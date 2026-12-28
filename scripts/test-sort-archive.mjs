#!/usr/bin/env node
/**
 * What the harness may learn from a transcript: work sessions only, never a
 * private project, never a folder it cannot place, never a prompt a tool wrote.
 * Held for the session miner on his PC and for the sorter of the archive.
 */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { deflateRawSync } from 'node:zlib'
import { parseClaudeCode, parseCodex } from './mine-sessions.mjs'
import { loadRegistry } from './lib/session-sample.mjs'
import { folderDropped, workTurns } from './lib/session-scope.mjs'

const HARNESS = resolve(import.meta.dirname, '..')
const registry = loadRegistry(HARNESS)
const home = 'C:\\Users\\someone\\dev'
for (const [cwd, want] of [
  [`${home}\\control-center`, null], [`${home}\\control-center\\src\\app`, null], ['/home/user/content-engine', null],
  [`${home}\\mindmaker-os\\control-center-systems-feed`, null], [`${home}\\mindmake\\content-engine-proactive-proof`, null],
  [`${home}\\personal-not-in-the-registry`, 'personal'], [`${home}\\personal-not-in-the-registry\\control-center`, 'personal'],
  [`${home}\\control-center\\personal-notes`, 'personal'], [`${home}\\music-watcher`, 'personal'], [`${home}\\dipti-health`, 'personal'], [`${home}\\kimon`, 'personal'],
  [`${home}\\mindmake-kits`, 'outside'], [`${home}\\estate`, 'unknown'], ['C:\\Windows\\system32', 'unknown'], [home, 'unknown'], [null, 'none'], ['', 'none'],
]) assert.equal(folderDropped(cwd, registry), want, String(cwd))

const claude = (text, cwd, extra = {}) => ({ type: 'user', sessionId: 's', uuid: `u-${text}`, cwd, timestamp: '2026-12-20T10:00:00Z', message: { role: 'user', content: text }, ...extra })
const lines = (rows) => rows.map((r) => JSON.stringify(r))
const work = `${home}\\control-center`, secret = `${home}\\personal-family`
const said = 'No, that is wrong. Never send it without asking me first.'

assert.equal(workTurns(parseClaudeCode(lines([claude(said, work)])), registry).turns.length, 1)
const mixed = workTurns(parseClaudeCode(lines([claude(said, work), claude('PRIVATE', secret)])), registry)
assert.deepEqual(mixed, { turns: [], dropped: { personal: 2 } }, 'One private turn drops the whole transcript')
assert.equal(parseClaudeCode(lines([claude('a', work, { isSidechain: true }), claude('b', work, { isCompactSummary: true }), claude('c', work, { origin: { kind: 'peer' } })])).length, 0)
assert.equal(parseClaudeCode(lines([claude('a', work, { origin: { kind: 'human' } }), claude('b', work)])).length, 2)

const message = (text) => ({ type: 'response_item', timestamp: '2026-12-20T11:00:00Z', payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text }] } })
const codex = (rows) => workTurns(parseCodex(lines(rows), { strict: true }), registry)
const meta = (cwd) => ({ type: 'session_meta', payload: { id: 'c', cwd } })
assert.deepEqual(codex([meta(work), message('The following is the Codex agent history added since. Do not stop.')]).dropped, { machine: 1 })
assert.deepEqual(codex([meta(work), message(said), { type: 'turn_context', payload: { cwd: secret } }, message('PRIVATE')]).dropped, { personal: 2 }, 'A Codex session that moves into a private folder is dropped')

// The commands themselves, end to end.
function zip(files) {
  const local = [], central = []
  let at = 0
  for (const [name, data] of files) {
    const body = deflateRawSync(data), n = Buffer.from(name)
    const l = Buffer.alloc(30), c = Buffer.alloc(46)
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(n.length, 26)
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(body.length, 20); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42)
    local.push(l, n, body); central.push(c, n); at += 30 + n.length + body.length
  }
  const dir = Buffer.concat(central), end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16)
  return Buffer.concat([...local, dir, end])
}
const root = mkdtempSync(join(tmpdir(), 'sort-archive-'))
try {
  const archive = join(root, 'archive')
  const file = (path, files) => { mkdirSync(join(archive, path, '..'), { recursive: true }); writeFileSync(join(archive, path), zip(files)) }
  mkdirSync(archive); writeFileSync(join(archive, 'CATALOG.jsonl'), '')
  const run = (out, since = '2026-12-01') => spawnSync(process.execPath, [join(HARNESS, 'scripts/sort-archive.mjs'), '--archive', archive, '--since', since, '--out', out], { encoding: 'utf8' })
  const out = join(root, 'list.txt')
  assert.match(run(out).stdout, /Nothing was measured/, 'An empty archive is never a zero')
  const split = Buffer.from(lines([claude('No, stop. The pieces were joined.', work)]).join('\n'))
  file('claude-code-transcripts/pc/2026-12-21/a.zip', [
    ['p/work.jsonl', lines([claude(said, work), claude('Old one, do not list it.', work, { timestamp: '2026-11-01T10:00:00Z' }), claude('thanks', work), claude(`No, that is wrong. ${'x'.repeat(2500)}`, work)]).join('\n')],
    ['p/private.jsonl', lines([claude('No, PRIVATE, never do that.', secret)]).join('\n')],
    ['p/big.jsonl.part-000-of-002', split.subarray(0, 90)]])
  file('claude-code-transcripts/pc/2026-12-21/b.zip', [['p/big.jsonl.part-001-of-002', split.subarray(90)], ['p/lost.jsonl.part-000-of-002', 'x']])
  file('claude-code-transcripts/pc/2026-12-28/a.zip', [['p/work.jsonl', lines([claude(said, work)]).join('\n')]])
  const done = run(out)
  assert.equal(done.status, 0, done.stderr)
  assert.doesNotMatch(done.stdout, /asking me|PRIVATE/, 'Only counts are printed')
  assert.match(done.stdout, /missing piece, not read: 1\./)
  assert.match(done.stdout, /personal 1/)
  assert.match(done.stdout, /: 4\. Likely corrections among them: 2\./, 'The same turn in two captures counts once')
  assert.match(done.stdout, /Not listed: 1 that do not read like a correction, 1 longer/, 'Every turn left off the list is counted')
  const list = readFileSync(out, 'utf8')
  assert.match(list, /asking me first/); assert.match(list, /pieces were joined/); assert.doesNotMatch(list, /PRIVATE|Old one/)
  const inside = run(join(HARNESS, 'sort-archive-test-output.txt'))
  assert.equal(inside.status, 2); assert.match(inside.stderr, /private/)
  assert.equal(run(out, 'yesterday').status, 2)

  // The miner on his PC: a private session gives it nothing to learn from.
  const sessions = join(root, 'sessions'), state = join(root, 'state')
  mkdirSync(sessions)
  writeFileSync(join(sessions, 'x.jsonl'), lines([meta(secret), message('No, PRIVATE_SENTINEL, never do that again.')]).join('\n') + '\n')
  const mined = spawnSync(process.execPath, [join(HARNESS, 'scripts/mine-sessions.mjs'), '--source', 'codex', '--path', sessions, '--state', state, '--dry-run'],
    { encoding: 'utf8', env: { ...process.env, HARNESS_CLAUDE_CLI: join(root, 'no-extractor') } })
  assert.equal(mined.status, 0, mined.stderr)
  assert.match(mined.stdout, /left out unread: personal 1/)
  assert.match(mined.stdout, /0 new turns, 0 excerpt/)
  assert.doesNotMatch(mined.stdout + mined.stderr + readFileSync(join(state, 'plan-codex.json'), 'utf8'), /PRIVATE_SENTINEL/)
} finally { rmSync(root, { recursive: true, force: true }) }
console.log('SORT ARCHIVE OK. Work sessions only, private projects and unplaced folders unread, machine prompts skipped, counts only on screen.')
