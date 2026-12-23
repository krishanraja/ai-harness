/** Exercise the real PowerShell wrapper against isolated Node fixtures. No transcript or network access. */
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { REASONS } from './heartbeat-reasons.mjs'

const wrapper = fileURLToPath(new URL('./Invoke-SessionMiner.ps1', import.meta.url))
const root = mkdtempSync(join(tmpdir(), 'harness-wrapper-'))
try {
  mkdirSync(join(root, 'scripts'))
  writeFileSync(join(root, 'scripts/deposit-transcripts.mjs'), 'process.exit(0)')
  writeFileSync(join(root, 'scripts/mine-sessions.mjs'), `
    import { appendFileSync } from 'node:fs'
    const source = process.argv[process.argv.indexOf('--source') + 1]
    appendFileSync(process.env.RESULT, source + '\\n')
    const [exit, message] = JSON.parse(process.env.CASES)[source]
    console.error(message + ' private-fixture')
    process.exit(exit)
  `)
  // Shadow gh with a function in a clean process on every platform.
  writeFileSync(join(root, 'test.ps1'), `
    function gh {
      Add-Content -LiteralPath $env:RESULT -Value ($args -join ' ')
      $global:LASTEXITCODE = 0
    }
    & $env:WRAPPER -RepositoryRoot $env:LOCALAPPDATA
    exit $LASTEXITCODE
  `)
  function check(first, second, expected, status, reason = '') {
    const result = join(root, 'result.txt')
    writeFileSync(result, '')
    const run = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-File', join(root, 'test.ps1')], {
      env: { ...process.env, LOCALAPPDATA: root, HARNESS_CLAUDE_CLI: 'unused', WRAPPER: wrapper,
        RESULT: result, CASES: JSON.stringify({ 'claude-code': first, codex: second }) }, encoding: 'utf8'
    })
    if (run.error) throw run.error
    const lines = readFileSync(result, 'utf8').trim().split(/\r?\n/)
    assert.deepEqual(lines.slice(0, 2), ['claude-code', 'codex'], run.stderr)
    assert.equal(run.status, expected)
    assert.equal(lines.length, 4)
    assert.ok(lines[2].includes('client_payload[status]=' + status))
    assert.ok(lines[3].includes('client_payload[status]=ok'))
    if (reason) {
      assert.ok(Object.hasOwn(REASONS, reason))
      assert.ok(lines[2].includes('client_payload[reason]=' + reason))
    } else assert.ok(!lines[2].includes('client_payload[reason]'))
    assert.ok(!lines.join('').includes('private-fixture'))
  }
  const ok = [0, ''], pending = [3, 'Submitted; durable ledger acknowledgement pending.']
  check(pending, ok, 3, 'degraded', 'miner-pending')
  check([1, '::error::Some episode interpretations failed validation'], pending, 1, 'blocked', 'miner-validation')
  check(pending, [1, '::error::The selected extractor could not interpret'], 1, 'blocked', 'miner-extractor')
  check(ok, [1, '::error::Durable acknowledgement unavailable'], 1, 'blocked', 'miner-receipts')
  check([3, 'Miner backlog remains.'], ok, 3, 'degraded', 'miner-backlog')
  check([3, 'Legacy cursor gap.'], ok, 3, 'degraded', 'miner-legacy')
  check([1, '::error::Miner stopped (legacy).'], ok, 1, 'blocked', 'miner-legacy')
  check(pending, [1, '::error::Source incomplete'], 1, 'blocked', 'miner-source')
  for (const [code, reason] of [['conflict', 'conflict'], ['readback', 'readback'], ['ledger', 'readback'],
    ['submission', 'submit'], ['changed', 'state'], ['interrupted', 'state'], ['source', 'source']]) {
    check(ok, [1, `::error::Miner stopped (${code}).`], 1, 'blocked', `miner-${reason}`)
  }
  check([1, 'Unexpected failure'], ok, 1, 'blocked', 'miner-other')
  check(ok, ok, 0, 'ok')
  console.log('17 session wrapper scenarios passed')
} finally {
  rmSync(root, { recursive: true, force: true })
}
