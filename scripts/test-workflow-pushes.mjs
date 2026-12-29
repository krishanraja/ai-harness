#!/usr/bin/env node
/**
 * A workflow step that pushes runs only on GitHub's own machines.
 *
 * On 28 December 2026 a session tested a change by running every step of the
 * workflows on a copy. Git on that machine was signed in to GitHub, so one step
 * pushed the change to main, and the judge panel never read it. Each such step
 * now stops at once anywhere else. No network.
 */

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, chmodSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'

const DIR = join(resolve(fileURLToPath(import.meta.url), '../..'), '.github/workflows')
const POWERSHELL_GUARD = `if ($env:GITHUB_ACTIONS -cne 'true') { throw "This step pushes to GitHub, so it runs only on GitHub's own machines." }`
const GUARD = `[ "\${GITHUB_ACTIONS:-}" = true ] || { echo "This step pushes to GitHub, so it runs only on GitHub's own machines."; exit 1; }`
/**
 * The publisher delivers this file to other projects byte for byte, in a version Krish approved, so it gets no line of its
 * own. Its push names a branch that only GitHub sets, and the shell stops where that name is missing.
 */
const DELIVERED = 'harness-repository-context.yml'
/** A line of a script that pushes. A comment does not. */
const pushes = (script) => script.split('\n').some((l) => !l.trim().startsWith('#') && /\bgit\b[^\n]*\bpush\b/.test(l))

const steps = readdirSync(DIR).filter((f) => /\.ya?ml$/.test(f)).flatMap((file) => Object.entries(parseYaml(readFileSync(join(DIR, file), 'utf8')).jobs || {})
  .flatMap(([job, { steps = [] }]) => steps.filter((s) => s.run && pushes(String(s.run))).map((s) => ({ file, shell: s.shell, at: `${file}, job ${job}, step ${s.name || s.run.slice(0, 40)}`, run: String(s.run) }))))
assert.ok(steps.length >= 11, `${steps.length} steps that push were found`)
for (const { file, shell, at, run } of steps) {
  const first = run.trimStart().split('\n')[0].trim()
  if (file !== DELIVERED) { assert.equal(first, shell === 'pwsh' ? POWERSHELL_GUARD : GUARD, `${at}: its first line has to be the guard`); continue }
  assert.match(first, /^set -[a-z]*u/, at)
  for (const line of run.split('\n').filter((l) => pushes(l))) assert.match(line, /"HEAD:\$GITHUB_REF_NAME"/, at)
}
assert.ok(pushes('x\n  if git push --quiet origin HEAD:main; then') && pushes('git -C there push') && !pushes('# git push happens elsewhere'))

// Parse the real PowerShell step without executing it. Exercise just its
// first line with a harmless marker, never a git command or a real tag.
const powershell = steps.filter(s => s.shell === 'pwsh')
assert.ok(powershell.some(s => s.file === 'release.yml'), 'the tag step must be guarded')
for (const { run: body, at } of powershell) {
  const parsed = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command',
    '[void][scriptblock]::Create([Console]::In.ReadToEnd())'], { input: body, encoding: 'utf8' })
  assert.equal(parsed.status, 0, at + ': ' + (parsed.error || parsed.stderr))
  for (const value of [undefined, 'false', 'TRUE', 'true']) {
    const env = { ...process.env }
    delete env.GITHUB_ACTIONS
    if (value !== undefined) env.GITHUB_ACTIONS = value
    const probe = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command',
      POWERSHELL_GUARD + '\nWrite-Output reached'], { env, encoding: 'utf8' })
    const pass = value === 'true'
    assert.equal(probe.status, pass ? 0 : 1, at)
    assert.equal(probe.stdout.trim(), pass ? 'reached' : '', at)
  }
}

// The guard itself, in the shell that runs it: nothing after it is reached anywhere else.
const dir = mkdtempSync(join(tmpdir(), 'push-guard-'))
try {
  writeFileSync(join(dir, 'git'), `#!/bin/sh\necho "$@" >> "${join(dir, 'asked')}"\n`)
  chmodSync(join(dir, 'git'), 0o755)
  const run = (env) => spawnSync('bash', ['-e', '-c', `${GUARD}\ngit push origin HEAD:main`], { encoding: 'utf8', env: { PATH: `${dir}:${process.env.PATH}`, ...env } })
  const here = run({})
  assert.deepEqual([here.status, existsSync(join(dir, 'asked'))], [1, false], here.stderr)
  assert.match(here.stdout, /runs only on GitHub's own machines/)
  assert.deepEqual([run({ GITHUB_ACTIONS: 'true' }).status, readFileSync(join(dir, 'asked'), 'utf8').trim()], [0, 'push origin HEAD:main'])
} finally { rmSync(dir, { recursive: true, force: true }) }

console.log(`WORKFLOW PUSHES OK: ${steps.length} steps push, and each stops anywhere but on GitHub's own machines`)
