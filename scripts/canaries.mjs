#!/usr/bin/env node
/**
 * The canary instrument.
 *
 * This replaced scripts/eval.mjs on 2026-09-08. The doctrine is in
 * contract/canary-contract.md; this file is the mechanism.
 *
 * A canary is a message sent to a real client on a real surface in a fresh task.
 * Two things follow from that and shape everything here:
 *
 *   1. It costs a minute of a person's or an agent's attention, so the set must
 *      be small, chosen deterministically, and honest about what it skips.
 *   2. A negative canary passes for free on a surface where the skill cannot
 *      fire at all. SURFACE proved that on 2026-09-08: video-engine's two
 *      negatives passed while its positive failed, because the skill had been
 *      removed from the client's catalog. Every negative there was vacuous and
 *      read as health.
 *
 * So a negative result is VOID on a surface where no positive passed. That is
 * arithmetic, not judgement, and it is the single rule this instrument exists
 * to enforce.
 *
 * Note what --record does with a failure: it records it and exits non-zero. A
 * malformed report is refused and stored nowhere, because it is not evidence
 * about anything. A failing surface is the most valuable evidence this
 * instrument produces and is always kept.
 *
 *   node scripts/canaries.mjs --sheet [--release <id>] [--surface <id>] [--out <path>]
 *   node scripts/canaries.mjs --sheet-json [--release <id>]
 *   node scripts/canaries.mjs --verify <report.json> [--surface <id>]
 *   node scripts/canaries.mjs --verify-interrupted <submission.json> --run-id <id>
 *   node scripts/canaries.mjs --record <submission.json> [--out-dir <scratch>]
 *
 * --sheet   renders the canary sheet for a release: what to send, where, and
 *           what each outcome would mean. Deterministic, so the same release
 *           always produces the same sheet and a report can be checked against it.
 * --verify  checks a submitted report against the sheet and the vacuity rule.
 * --record  verifies, then writes it to state/canaries/ for the audit to read.
 */

import { mkdirSync, readFileSync, writeFileSync, linkSync, unlinkSync, lstatSync, realpathSync, rmdirSync } from 'node:fs'
import { createHash, randomUUID } from 'node:crypto'
import { join, relative, isAbsolute, sep, resolve, dirname } from 'node:path'
import { isDeepStrictEqual, parseArgs } from 'node:util'
import { appendUsage, readLedger, ruleIds, ruleIdsForSkill } from './brain-usage.mjs'
import { evidenceJson } from './lib/evidence-json.mjs'
import { HARNESS, approvedRelease, registry, TIER1, suites } from './lib/canary-sheet.mjs'
import { assessCanary, canarySheet, recordFields, clientFor, allowedOwners } from './lib/canary-evidence.mjs'

const usage = [
  'Use one command. Set --release <id> to inspect a specific release.',
  '  --sheet [--surface <id>] [--out <new-file>]',
  '  --sheet-json',
  '  --verify <report> [--surface <id>]',
  '  --verify-interrupted <submission> --run-id <id>',
  '  --record <submission> [--surface <id>] [--out-dir <private-directory>]',
].join('\n')
const modes = {
  sheet: ['surface', 'out'], 'sheet-json': [], verify: ['surface'],
  'verify-interrupted': ['run-id'], record: ['surface', 'out-dir'],
}
function options() {
  const definitions = Object.fromEntries([...Object.keys(modes), 'release', 'surface', 'out', 'run-id', 'out-dir'].map((k) => [
    k, { type: k.startsWith('sheet') ? 'boolean' : 'string', multiple: true },
  ]))
  const { values } = parseArgs({ options: definitions, strict: true, allowPositionals: false })
  const selected = Object.keys(modes).filter((k) => values[k])
  const mode = selected[0]
  if (selected.length !== 1 || Object.keys(values).some((k) => ![mode, 'release', ...modes[mode]].includes(k) ||
      values[k].length !== 1 || !String(values[k][0]).trim() || String(values[k][0]).startsWith('--')) ||
      (mode === 'verify-interrupted' && !values['run-id'])) throw new Error()
  if (values.surface && (!clientFor(values.surface[0]) || !Object.hasOwn(registry.surface_deployments, values.surface[0]))) throw new Error()
  return Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v[0]]))
}
if (process.argv.length === 3 && process.argv[2] === '--help') { console.log(usage); process.exit(0) }
let args
try { args = options() } catch { console.error(usage); process.exit(2) }
const RELEASE = args.release || approvedRelease
function sheet({ skills: selected, cases, changed, unproven, sheet_sha256, source_commit }) {
  const out = []
  const p = (s = '') => out.push(s)
  const surface = args.surface || 'codex-current'
  p(`# Canary sheet · ${RELEASE} · ${surface}`)
  if (RELEASE !== approvedRelease) p('**Preview only. This sheet cannot establish current client evidence.**')
  else p(source_commit ? `Release source · ${source_commit}` : 'Source history unavailable. Using the local evaluation files.')
  p()
  p('Use one fresh task per message on the named client. Record observed skill loads in order.')
  p()
  p('Outcomes, and only these four: `fired`, `not-fired`, `wrong-skill` (name it), `unreachable` (absent from the catalog, or the client refused).')
  p()
  p('`not-fired` and `unreachable` look identical from the outside and mean opposite things. Collapsing them is how a launcher that could not launch passed three canaries on 2026-09-08. If a skill is missing from the catalog, that is `unreachable`.')
  p()
  p('**A negative result proves nothing on a surface where no positive passed.** A skill that cannot fire also cannot fire wrongly.')
  p()
  let n = 0
  for (const skill of selected) {
    const chosen = cases.filter((c) => c.skill === skill)
    if (!chosen.length) continue
    const why = TIER1[skill] || (changed.skills.includes(skill) ? 'Its bytes changed in this release.' : unproven.includes(skill) ? 'No positive canary has ever fired for it on any surface, so it stays on every sheet until one does.' : 'On rotation this release, so coverage does not go permanently stale.')
    p(`## ${skill}`)
    p()
    p(`> ${why}`)
    p()
    for (const c of chosen) {
      n++
      const owners = allowedOwners(c)
      const observable = owners.filter((s) => suites.includes(s))
      const expect = c.should_trigger === true
        ? `Load ${skill}${c.role === 'positive-explicit' ? ' by explicit invocation' : ''}.`
        : c.role === 'containment'
          ? `Keep ${skill} out of implicit routing. Unreachable or no load is expected.`
          : `Exclude ${skill}.` + (observable.length ? ` Check for ${observable.join(' or ')}.`
            : owners.length ? ` Only exclusion is observable. The owner (${owners.join(' or ')}) is outside the catalog.` : '')
      p(`**${c.id}**${c.load_bearing ? ' · Required positive' : ''}`)
      p()
      p(`> ${String(c.prompt).replace(/\n/g, '\n> ')}`)
      p()
      p(expect)
      p()
    }
    p()
  }
  p('---')
  p()
  p(`${n} canaries across ${selected.length} skills, of ${suites.length} with cases. Coverage is deliberately partial; \`node scripts/audit-harness.mjs\` names what has never been canaried.`)
  p()
  p('Save the original submission privately. The fragment below shows one result. Include every selected case.')
  p()
  p('```json')
  p(JSON.stringify({
    schema_version: 1,
    release: RELEASE,
    surface,
    client: clientFor(surface),
    ran_at: new Date().toISOString().slice(0, 10),
    sheet_sha256,
    manifest_sha256: RELEASE === approvedRelease ? registry.latest_approved_release.manifest_sha256 : undefined,
    asked_by: 'Name the requester and approval reference here.',
    ran_by: 'Name the operator here.',
    results: [{ id: 'verification-trigger-001', outcome: 'fired', loaded_skills: ['verification-loop'], note: 'Observed the verification skill.' }],
  }, null, 2))
  p('```')
  p()
  p('Use `node scripts/canaries.mjs --verify <submission>` first. To rehearse recording, add `--out-dir <private-directory>` to `--record <submission>`. A failure is retained with exit 1. An invalid submission or conflict exits 2. Never overwrite a prior result.')
  return out.join('\n') + '\n'
}

// Write once. A same-directory hard link publishes only complete bytes and
// cannot replace another writer's destination. An exact replay can repair a
// missing citation after interruption. A disagreement needs a separate run.
function storeEvidence(dest, record) {
  const tmp = `${dest}.${randomUUID()}.tmp`
  writeFileSync(tmp, JSON.stringify(record, null, 2) + '\n', { flag: 'wx', mode: 0o600 })
  try {
    linkSync(tmp, dest)
    return 'Recorded'
  } catch (e) {
    if (e.code !== 'EEXIST') throw e
    let prior
    try {
      if (lstatSync(dest).isFile()) prior = evidenceJson(readFileSync(dest))
    } catch { /* An unreadable receipt must also survive. */ }
    if (!isDeepStrictEqual(prior, record)) return null
    return 'Already recorded'
  } finally { unlinkSync(tmp) }
}

// Check the nearest existing parent before creating any scratch paths.
// In particular, a misspelled or linked --out-dir must not touch a ledger.
function prepareDirectory(name, scratch) {
  const dir = resolve(name)
  const realRoot = realpathSync(HARNESS)
  function check() {
    let parent = dir
    while (!lstatSync(parent, { throwIfNoEntry: false })) parent = dirname(parent)
    if (!lstatSync(parent).isDirectory()) throw new Error()
    const path = relative(realRoot, resolve(realpathSync(parent), relative(parent, dir)))
    if (!scratch) {
      if (path !== join('state', 'canaries')) throw new Error()
    } else if (!path || (!isAbsolute(path) && ['state', 'brain', 'skills', '.git'].includes(path.split(sep)[0].toLowerCase()))) {
      throw new Error()
    }
  }
  check()
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  check()
  return dir
}

function recordReport(v, inputHash) {
  const dir = prepareDirectory(args['out-dir'] || join(HARNESS, 'state/canaries'), !!args['out-dir'])
  // Serialize the publish + citation pair. Never remove another writer's
  // lock, including one left by a killed recorder.
  const lock = join(dir, '.canary-record.lock')
  try { mkdirSync(lock, { mode: 0o700 }) } catch {
    console.error('Canary recorder is locked. Check for an active writer before recovering the interrupted run.')
    return false
  }
  try { return publish(v, inputHash, dir) } finally { rmdirSync(lock) }
}

function publish(v, inputHash, dir) {
  const usageRoot = args['out-dir'] ? join(dir, 'brain-usage-root') : HARNESS
  for (const path of [usageRoot, join(usageRoot, 'brain'), join(usageRoot, 'brain/usage.jsonl')]) {
    const info = lstatSync(path, { throwIfNoEntry: false })
    if (info && (info.isSymbolicLink() || (info.isFile() && info.nlink !== 1))) throw new Error('Unexpected link in evidence directory.')
  }
  try { readLedger(usageRoot, { strict: true }) } catch {
    console.error('Incomplete or duplicate citation history. Preserve the ledger, restore a verified copy and replay the same submission.')
    return false
  }
  const ref = `${v.report.release}-${v.report.surface}`
  const dest = join(dir, `${ref}.json`)
  const record = { ...v.report, ...recordFields(v) }
  const applied = storeEvidence(dest, record)
  if (!applied) {
    console.error('Evidence conflict. Original report and citations preserved. Keep this submission separate and compare the two runs.')
    return false
  }

  // A citation establishes only that a positive skill was reachable. Isolate
  // scratch runs from the real ledger even on a failure or a retry.
  const rows = v.positivePassed.flatMap((skill) => ruleIdsForSkill(skill).map((rule_id) => ({
    rule_id, producer: 'canary', ref, verdict: 'fired', asked_by: v.report.asked_by,
  })))
  const wrote = appendUsage(rows, { root: usageRoot, validIds: ruleIds() })
  console.log(`${applied} ${ref}.json • ${wrote.length} new reachability citations`)
  // The parent must not treat an arbitrary Node exit 1 as a new failed report.
  const digest = createHash('sha256').update(readFileSync(dest)).digest('hex')
  console.log(`CANARY_RECEIPT ${inputHash} ${digest} ${v.verdict}`)
  return true
}

function check() {
  const record = !!args.record
  const resume = !!args['verify-interrupted']
  const path = args.record || args['verify-interrupted'] || args.verify
  let raw, submission
  try {
    if (!lstatSync(path).isFile()) throw new Error('Expected a regular report file.')
    raw = readFileSync(path)
    submission = evidenceJson(raw)
  } catch {
    console.error('Cannot read the report as JSON. Keep the original and check the saved submission before retrying.')
    return 2
  }
  const v = assessCanary(submission, {
    release: RELEASE, surface: args.surface, archived: !record && !resume,
    submission: resume || (record && (!args['out-dir'] || RELEASE === approvedRelease)),
  })
  if (record && Object.hasOwn(v.report, 'verdict')) {
    v.problems.push('This is a recorded result. Verify it read-only or use the original submission.')
  }
  if ((resume || (record && !args['out-dir'])) && !v.sheet.source_commit) {
    v.problems.push('The approved source is unavailable. Use the complete release history for recovery or recording.')
  }
  if (resume && (submission?.surface !== 'claude-code-user' || submission?.client !== 'claude' ||
      submission?.ran_by !== 'Invoke-HarnessSync.ps1' || !args['run-id'] || submission.run_id !== args['run-id'] || Object.hasOwn(submission, 'verdict'))) {
    v.problems.push('Expected the original interrupted Claude submission.')
  }
  for (const n of v.notes) console.log(n)
  if (v.problems.length) {
    console.error('Invalid canary evidence. No report recorded.')
    for (const p of [...new Set(v.problems)].slice(0, 8)) console.error(`- ${p}`)
    console.error('Keep the source file. Compare it with --sheet-json for the same release.')
    return 2
  }
  if (RELEASE !== approvedRelease) console.log('PREVIEW • Outside the approved release. No current client verdict.')
  const label = `${v.report.surface}  ${v.report.release}`
  const print = v.failing.length ? console.error : console.log
  print(`${v.verdict.toUpperCase()}  ${label}`)
  for (const failure of v.failing) print(`  ${failure}`)
  for (const r of v.report.results.filter((r) => r.attempts && r.passing_attempt_count < 2)) {
    print(`  ${r.id} matched ${r.passing_attempt_count} of 3 attempts.`)
  }
  if (v.vacuous.length) print(`  Void results without a passing positive: ${v.vacuous.length}.`)
  const gaps = v.unmeasuredRoutes.length + v.unmeasuredCapabilities.length
  if (gaps) {
    const routes = v.unmeasuredRoutes.length, capabilities = v.unmeasuredCapabilities.length
    print(`  Unmeasured   ${routes} route${routes === 1 ? '' : 's'}, ${capabilities} client capabilit${capabilities === 1 ? 'y' : 'ies'}.`)
    for (const gap of [...v.unmeasuredRoutes, ...v.unmeasuredCapabilities]) {
      print(`    ${gap.id}   ${gap.expected_route?.join(' or ') || gap.capability.replaceAll('_', ' ')}`)
    }
  }
  if (v.failing.length) print('  Keep the failure. Check the named client and repeat the failed case with adjacent controls in a fresh run.')
  else if (!gaps) print(`  ${v.positivePassed.length} skills with a passing positive on this client.`)
  const inputHash = createHash('sha256').update(raw).digest('hex')
  if (resume) console.log(`CANARY_VERIFIED ${inputHash} ${v.report.manifest_sha256} ${v.verdict}`)
  if (record && !recordReport(v, inputHash)) return 2
  return v.failing.length ? 1 : 0
}

try {
  if (args['sheet-json']) {
    const { changed, unproven, ...selected } = canarySheet(RELEASE)
    if (RELEASE === approvedRelease) selected.manifest_sha256 = registry.latest_approved_release.manifest_sha256
    else selected.preview = true
    console.log(JSON.stringify(selected, null, 2))
  } else if (args.sheet) {
    const text = sheet(canarySheet(RELEASE))
    if (args.out) {
      prepareDirectory(dirname(args.out), true)
      writeFileSync(args.out, text, { flag: 'wx', mode: 0o600 })
    } else process.stdout.write(text)
  } else process.exitCode = check()
} catch {
  console.error('Canary check interrupted. Retain the source and any existing reports. Check the release, input and destination, then replay the same submission.')
  process.exitCode = 2
}
