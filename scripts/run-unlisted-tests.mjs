#!/usr/bin/env node
/**
 * Run every test file that no workflow names.
 *
 * A test counts only when something runs it. internal-auditor may bring a new
 * test with a code fix and may not change a workflow, so on 27 December 2026
 * its first fix here arrived with a sound test that nothing would have run
 * again. This runs such a test from the pull request that brings it.
 *
 * Exit 1: one of them failed. Usage: node scripts/run-unlisted-tests.mjs [--list]
 */

import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { TEST_FILE } from './lib/auditor-fix.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const LIMIT = 5 * 60 * 1000

/**
 * The test files no workflow runs. Pure. A workflow names one by its path, or
 * by its bare name in quotes, as the loop in validate.yml does. A comment
 * that mentions a test does not run it.
 */
export function unlisted(files, workflows) {
  const lines = workflows.join('\n').split('\n').filter((l) => !/^\s*#/.test(l)).join('\n')
  return files.filter((f) => TEST_FILE.test(f)).filter((f) => {
    const name = f.match(/test-([A-Za-z0-9_-]+)\.mjs$/)[1]
    return !new RegExp(`(?<![\\w./-])${f.replace(/[.]/g, '\\.')}(?![\\w-])`).test(lines) && !lines.includes(`'${name}'`)
  }).sort()
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = readdirSync(join(HARNESS, 'scripts'), { recursive: true }).map((f) => `scripts/${String(f).replaceAll('\\', '/')}`)
  const flows = join(HARNESS, '.github/workflows')
  const found = unlisted(files, readdirSync(flows).filter((f) => /\.ya?ml$/.test(f)).map((f) => readFileSync(join(flows, f), 'utf8')))
  if (process.argv.includes('--list')) { console.log(found.join('\n')); process.exit(0) }
  const failed = found.filter((f) => {
    const r = spawnSync(process.execPath, [join(HARNESS, f)], { cwd: HARNESS, encoding: 'utf8', timeout: LIMIT, maxBuffer: 64 * 1024 * 1024 })
    console.log(`${r.status === 0 ? 'ok  ' : 'FAIL'}  ${f}`)
    if (r.status !== 0) console.log(`${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? `${r.error.message}\n` : ''}`)
    return r.status !== 0
  })
  console.log(failed.length ? `UNLISTED TESTS FAILED: ${failed.length} of ${found.length}` : `UNLISTED TESTS OK (${found.length})`)
  process.exit(failed.length ? 1 : 0)
}
