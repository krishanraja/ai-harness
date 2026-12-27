#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const harness = resolve(fileURLToPath(import.meta.url), '../..')
const output = execFileSync(process.execPath, ['scripts/audit-harness.mjs'], {
  cwd: harness,
  encoding: 'utf8',
})

const failures = []

if (output.includes('**video-engine on codex-surface-07a67cda9f99.**')) {
  failures.push('A superseded unreachable result still opens a live video-engine finding after a later positive canary.')
}

if (!output.includes('then a positive canary on the same surface proved it reachable')) {
  failures.push('The audit did not preserve the superseded reachability failure as measured historical evidence.')
}

if (output.includes('**session-feed.**')) {
  failures.push('The retired local session-feed still appears as an expected heartbeat.')
}

if (!output.includes('**claude-secondary-cloud.** No release has ever been recorded for this surface')) {
  failures.push('A governed surface with no recorded release does not open a surface-parity finding.')
}

// The chain reference sets its own re-check date. On the day it is quiet; a day past it the audit says so.
const audited = (today) => execFileSync(process.execPath, ['scripts/audit-harness.mjs', '--today', today], { cwd: harness, encoding: 'utf8' })
const { REFERENCE, recheckBy } = await import('./check-compositions.mjs')
const due = recheckBy(readFileSync(resolve(harness, REFERENCE), 'utf8'))
const after = new Date(Date.parse(`${due}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)
if (audited(due).includes('was to be checked again by')) failures.push('The chain reference is called out of date on the day it is due.')
if (!audited(after).includes(`was to be checked again by ${due}`)) failures.push('A chain reference past its own re-check date opens no finding.')

if (failures.length) {
  console.error(`AUDIT TEST FAILED:\n- ${failures.join('\n- ')}`)
  process.exit(1)
}

console.log('AUDIT TEST PASSED: later reachability supersedes an older failure, and retired clocks stay retired.')
