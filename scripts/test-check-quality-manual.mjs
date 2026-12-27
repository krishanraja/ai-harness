#!/usr/bin/env node
// Runs the real quality manual check on a copy of the manual with a whole part cut out.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manual = readFileSync(join(root, 'docs/QUALITY_MANUAL.md'), 'utf8').replace(/\r\n/g, '\n')
// Beside the real manual, so its relative links resolve the same way. Removed at the end.
const file = join(root, 'docs', `.qm-test-${process.pid}.md`)

const run = (text) => {
  writeFileSync(file, text)
  return spawnSync(process.execPath, [join(root, 'scripts/check-quality-manual.mjs'), relative(root, file)], { encoding: 'utf8' })
}

try {
  const whole = run(manual)
  assert.equal(whole.status, 0, `the real manual must pass: ${whole.stderr}`)

  const heading = '### The skills\n'
  const from = manual.indexOf(heading)
  assert.ok(from > 0, 'fixture heading found')
  const next = manual.indexOf('\n### ', from + heading.length)
  const cut = run(manual.slice(0, from) + manual.slice(next + 1))
  assert.notEqual(cut.status, 0, 'a manual with a whole part removed must fail')
  assert.match(cut.stderr, /The skills/, 'the failure must name the missing part')

  const added = run(manual.replace('\n## The loop', '\n### A brand new part\n\n- **Bar.** x\n- **Good.** x\n- **Bad.** x\n- **Check.** None yet: a test of it.\n- **Judge.** x\n- **Last result.** x\n- **Raise it.** x\n- **Stop when.** x\n\n## The loop'))
  assert.equal(added.status, 0, `adding a part must stay possible: ${added.stderr}`)
  console.log('ok: a removed part is refused by name, an added part is accepted')
} finally {
  rmSync(file, { force: true })
}
