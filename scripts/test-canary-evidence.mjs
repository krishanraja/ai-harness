#!/usr/bin/env node
// Local fixture submissions only. No invocation of a client or real recorder.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { HARNESS, approvedRelease as release, registry, canarySheet, historicalReport, historicalPositive } from './lib/canary-sheet.mjs'
import { assessCanary, readSurfaceCanary, recordFields } from './lib/canary-evidence.mjs'
import { evidenceJson } from './lib/evidence-json.mjs'
import { describeInstall, installNote, statusText, nextStep } from './lib/operator-status.mjs'
import { compareFollowUp, focusCase, releaseEvidence } from './lib/release-evidence.mjs'
import { createHash } from 'node:crypto'

const sheet = canarySheet()
const pin = registry.latest_approved_release
const now = new Date().toISOString()
const date = now.slice(0, 10)
const run = now.slice(0, 19).replace(/[-:]/g, '') + 'Z'
const base = {
  schema_version: 1, release, client: 'codex', surface: 'codex-current',
  ran_at: date, ran_by: 'Invoke-HarnessSync.ps1', run_id: run, checked_at_utc: now,
  asked_by: `${pin.approved_by}: approved rollout and live canary verification for ${release} in state/skill-registry.yaml.`,
  sheet_sha256: sheet.sheet_sha256, manifest_sha256: pin.manifest_sha256,
  capabilities: { explicit_manual_invocation: false },
  results: sheet.cases.map((c) => c.should_trigger
    ? { id: c.id, outcome: 'fired', loaded_skills: [c.skill], note: `Fixture read ${c.skill}.` }
    : { id: c.id, outcome: 'not-fired', loaded_skills: [], note: 'Fixture had no reads.' }),
}
const check = (r) => assessCanary(r, { sheet, submission: true })
const id = 'verification-trigger-005', neg = 'verification-trigger-013'
for (const entry of sheet.cases) {
  const selected = focusCase(sheet, entry.id)
  assert.equal(selected.selected, true)
  assert.equal(selected.skill, entry.skill)
  assert.equal(selected.shouldTrigger, entry.should_trigger)
  assert.equal(selected.prompt, entry.prompt.replace(/[\r\n]+/g, ' '))
}
assert.equal(focusCase(sheet, 'verification-trigger-025').selected, false)
// A generic retest, a checkout acceptance test and a plan with no result
// have different owners. Looking them up cannot add them to the submission.
const beforeFocus = JSON.stringify(sheet)
for (const [key, owner, trigger, neighbor] of [
  [id, 'verification-loop', true, null],
  ['verification-trigger-025', 'verification-loop', true, 'krish-build'],
  ['verification-trigger-032', 'verification-loop', false, 'strategy-brief'],
  ['uxqa-trigger-007', 'ux-testing-agent', true, null],
]) {
  const entry = focusCase(sheet, key)
  assert.deepEqual([entry.skill, entry.shouldTrigger, entry.neighbor], [owner, trigger, neighbor])
}
assert.equal(JSON.stringify(sheet), beforeFocus)
assert.equal(focusCase(sheet, neg).kind, 'negative')
assert.throws(() => focusCase(sheet, '005'), { code: 'UNKNOWN_CASE' })
// v2026.12.26.4 put tool-router on the sheet, and its capital ids were refused.
assert.equal(focusCase({ cases: [] }, 'TP01').skill, 'tool-router')
for (const bad of ['<b>TP01</b>', 'TP01 x', 'TP01|x', '-TP01', 'T'.repeat(101)]) {
  assert.throws(() => focusCase({ cases: [{ ...sheet.cases[0], id: bad }] }, bad), { code: 'UNKNOWN_CASE' })
}
const unrelated = { issues: [], clients: [{ route: 'failed', name: 'Codex', details: [
  { id, failed: false }, { id: 'strategy-trigger-001', failed: true },
] }] }
assert.doesNotMatch(nextStep(unrelated), /005/)
for (const [status, reason] of [['stale', 'another release'], ['reported', 'job clock']]) {
  const text = nextStep({ release, issues: [], status: 'incomplete', clients: [
    { name: 'Codex', install: { status }, route: 'unmeasured' },
  ] })
  assert.ok(text.includes(reason) && text.includes('Codex') && text.includes(release))
  assert.doesNotMatch(text, /005|passed|verified/)
}
// A client one release behind has an install and is waiting. The page must not
// read as though nothing was installed, or give a date nobody recorded.
{
  const behind = { release: 'v2026.12.25.4', install: { status: 'stale', deployed: '2026-12-26', behind: true } }
  assert.equal(describeInstall(behind, true), 'v2026.12.25.4, installed 2026-12-26')
  assert.equal(describeInstall(behind), 'v2026.12.25.4')
  assert.equal(installNote(behind), 'Installed. A newer release is waiting.')
  const undated = { release: 'v2026.12.25.4', install: { status: 'stale', deployed: null, behind: true } }
  assert.equal(describeInstall(undated, true), 'v2026.12.25.4')
  assert.equal(installNote(undated), 'A newer release is waiting.')
  // The approved release was set back to one before the client's own.
  assert.equal(installNote({ ...behind, install: { ...behind.install, behind: false } }), 'Installed. The approved release is an older one.')
  assert.equal(installNote({ release: null, install: { status: 'stale', deployed: null } }), 'No install recorded.')
  assert.equal(installNote({ release, install: { status: 'verified' } }), 'Awaiting current release')
  const inventory = structuredClone(registry)
  const held = (surface, release_id, installed_ordinal_aggregate_sha256) => Object.assign(inventory.surface_deployments[surface],
    { release_id, deployed_at_utc: '2000-01-02T08:00:00Z', installed_ordinal_aggregate_sha256 })
  held('codex-current', 'v2000.01.01.1', 'A'.repeat(64))
  held('claude-code-user', 'v2000.01.01.1', null)
  held('cursor-primary', 'v2099.01.01.1', 'A'.repeat(64))
  const page = releaseEvidence({ inventory, snapshot: true }).clients
  const note = (surface) => { const row = page.find((c) => c.surface === surface); return [describeInstall(row, true), installNote(row)] }
  assert.deepEqual(note('codex-current'), ['v2000.01.01.1, installed 2000-01-02', 'Installed. A newer release is waiting.'])
  assert.deepEqual(note('claude-code-user'), ['v2000.01.01.1', 'A newer release is waiting.'], 'a day with no hash beside it proves nothing')
  assert.deepEqual(note('cursor-primary'), ['v2099.01.01.1, installed 2000-01-02', 'Installed. The approved release is an older one.'])
}
const find = (r, key = id) => r.results.find((row) => row.id === key)
const repeat = (attempts, i, count) => ({
  ...attempts[i], attempts, attempt_count: 3, passing_attempt_count: count,
  note: `Repeat-on-mismatch: ${count}/3 attempts met the declared route. ${attempts[i].note}`,
})
const other = { id, outcome: 'wrong-skill', note: 'Fixture read krish-principles.', loaded_skills: ['krish-principles'] }
const good = find(base)
const failed = structuredClone(base)
Object.assign(find(failed), repeat([other, good, other], 0, 1))
const breach = structuredClone(base)
const missing = { id: neg, outcome: 'unreachable', note: 'No turn.', loaded_skills: [] }
const hit = { ...good, id: neg }
Object.assign(find(breach, neg), repeat([missing, hit, hit], 1, 0))
assert.equal(check(base).verdict, 'partial')
assert.ok(check(base).unmeasuredCapabilities.some((c) => c.capability === 'authority_activation'))
assert.equal(check(failed).verdict, 'failed')
assert.ok(check(failed).failing[0].includes(id))
assert.equal(check(breach).verdict, 'failed')
assert.ok(check(breach).failing[0].includes(neg))
assert.equal(check({ ...failed, ...recordFields(check(failed)) }).verdict, 'failed')

let refusals = 0
function reject(edit, fixture = failed) {
  const copy = structuredClone(fixture)
  edit(copy, find(copy))
  assert.equal(check(copy).verdict, 'invalid', String(edit))
  refusals++
}
reject((r) => { r.verdict = 'passed' })
reject((r) => { r.failures = [] })
reject((r) => { r.results.pop() })
reject((r) => { r.results.push(r.results[0]) })
reject((r) => { r.results[0] = null })
reject((r) => { r.manifest_sha256 = 'F'.repeat(64) })
reject((r) => { r.sheet_sha256 = 'a'.repeat(64) })
reject((r) => { r.surface = 'cursor-primary' })
reject((r) => { r.surface = 'test-surface'; r.client = 'test' })
reject((r) => { r.ran_by += ' ' })
reject((r) => { r.ran_at = '2026-02-31' })
reject((r) => { r.run_id = '20010101T000000Z' })
reject((r) => { r.checked_at_utc = '2900-01-01T00:00:00Z' })
reject((r) => { r.asked_by = 'fixture' })
reject((r) => { r.simulated = true })
assert.match(check({ ...failed, simulated: true, verified: false }).problems[0], /simulation or unverified submission/)
reject((r) => { r.verified = 'false' })
reject((r) => { r.test_only = null })
reject((r) => { r.source_commit = '0'.repeat(40) })
for (const field of ['Simulated', 'Test_Only', 'Verified', 'Source_Commit', 'host', 'surface_id', 'started_at_utc', 'deployed_at_utc']) {
  reject((r) => { r[field] = 'contradictory' })
}
reject((r) => { r.results[0].simulated = true })
reject((r) => { r.asked_by = 'Name the requester and approval reference here.' })
reject((r) => { r.capabilities.explicit_manual_invocation = true })
reject((r, x) => { x.passing_attempt_count = 2 })
reject((r, x) => { x.attempts[1].attempts = [] })
reject((r, x) => { x.attempts[1].loaded_skills = [] })
reject((r, x) => { x.attempts.splice(2) })
reject((r, x) => { x.attempts[2].id = neg })
reject((r, x) => { x.loaded_skills = ['verification-loop'] })
reject((r) => { r.results[r.results.indexOf(find(r))] = { ...other } })
reject((r) => { Object.assign(find(r, neg), repeat([missing, hit, hit], 0, 0)) }, breach)
reject((r, x) => { delete x.loaded_skills; x.note = 'verification-loop never fired.' }, base)
reject((r) => { find(r, neg).loaded_skills = ['verification-loop'] }, base)
reject((r) => { find(r, neg).loaded_skills = [null] }, base)
assert.throws(() => evidenceJson('{"outcome":1,"out\\u0063ome":2}'))
assert.throws(() => evidenceJson('{"outcome":1,"Outcome":2}'))
assert.deepEqual(evidenceJson('{"a":"{\\\"sample\\\":0}","b":{"a":2}}').b, { a: 2 })
assert.equal(historicalPositive({ ...good, loaded_skills: [] }), false)
assert.equal(historicalPositive({ id, outcome: 'fired', note: 'verification-loop never fired.' }), false)
assert.equal(historicalReport({ ...base, release: 'v2001.01.01.1', ran_at: '2000-02-01', verdict: 'passed' },
  'v2001.01.01.1-codex-current.json', release), false)

const scratch = mkdtempSync(join(tmpdir(), 'canary-evidence-'))
try {
  const expected = `state/canaries/${release}-cursor-primary.json`
  const unlinked = () => readSurfaceCanary('cursor-primary', { release_id: release }, { root: scratch })
  assert.equal(unlinked().verdict, 'manual-required')
  mkdirSync(join(scratch, 'state/canaries'), { recursive: true })
  writeFileSync(join(scratch, expected), '{"verdict":"failed"}')
  assert.equal(unlinked().verdict, 'invalid')
  assert.equal(unlinked().path, expected)
  const out = join(scratch, 'reports'), path = join(scratch, 'submission.json')
  const checked = (flags, expected) => {
    const r = spawnSync(process.execPath, [join(HARNESS, 'scripts/canaries.mjs'), ...flags], { cwd: scratch, encoding: 'utf8' })
    assert.equal(r.status, expected, r.stderr)
    return r
  }
  const record = ['--record', path, '--out-dir', out]
  const report = join(out, `${release}-codex-current.json`)
  writeFileSync(path, JSON.stringify(failed))
  checked(['--verify', path, '--surface', 'codex-current'], 1)
  checked(['--verify', path, '--surface', 'claude-code-user'], 2)
  checked(['--verify', path, '--relese', release], 2)
  checked([...record, '--out-dir', out], 2)
  checked([...record, '--surface', 'claude-code-user'], 2)
  checked([...record, '--run-id', run], 2)
  assert.equal(existsSync(out), false)
  const template = checked(['--sheet', '--surface', 'claude-code-user'], 0)
  assert.match(template.stdout, /"surface": "claude-code-user"/)
  assert.match(template.stdout, /"client": "claude"/)
  assert.doesNotMatch(template.stdout, /naming .task system./)
  checked(['--sheet-json', '--out', out], 2)
  assert.match(checked(['--sheet', '--release', 'v2000.01.01.1'], 0).stdout, /Preview only/)
  assert.match(checked(record, 1).stdout, /CANARY_RECEIPT [a-f0-9]{64} [a-f0-9]{64} failed/)
  const original = readFileSync(report)
  checked(['--record', report, '--out-dir', join(scratch, 'second')], 2)
  assert.equal(existsSync(join(scratch, 'second')), false)
  const ledger = join(out, 'brain-usage-root/brain/usage.jsonl')
  const prior = readFileSync(ledger)
  checked(record, 1)
  assert.deepEqual(readFileSync(ledger), prior)
  assert.deepEqual(readFileSync(report), original)
  // A manual or new machine report cannot overwrite a saved failed run
  // in the common reader used by status, audit, observe and the scoreboard.
  const surface = base.surface
  const linked = `state/canaries/${release}-${surface}.json`
  const installPath = `state/deployments/${release}-${surface}.json`
  const backup = `C:/fixture/.codex/skills.harness-backups/${surface}/${release}-${run}-0123abcd`
  mkdirSync(join(scratch, 'state/deployments'))
  writeFileSync(join(scratch, installPath), JSON.stringify({
    schema_version: 1, surface_id: surface, release_id: release, source_commit: pin.source_commit,
    result: 'installed-and-hash-verified', deployed_at_utc: now, artifact_hash_algorithm: pin.artifact_hash_algorithm,
    target: 'C:/fixture/.codex/skills', backup_directory: backup, manifest_sha256: pin.manifest_sha256,
    skills: Array.from({ length: 35 }, (_, n) => ({
      name: 'fixture-' + n, installed_sha256: 'A'.repeat(64), package_sha256: 'B'.repeat(64),
    })),
  }))
  const deployment = {
    release_id: release, evidence: [linked, installPath], deployed_at: date, deployed_at_utc: now,
    source_commit: pin.source_commit, per_skill_hashes_exact: 35, installed_ordinal_aggregate_sha256: pin.skills_tree_aggregate_sha256,
    installed_file_count: 330, installed_skill_count: 35, status: 'current-installed-hash-verified-automatic-install',
  }
  const evidence = { surface, client: 'codex', results: failed.results, status: 'failed', report: linked,
    submission_sha256: createHash('sha256').update(JSON.stringify(failed)).digest('hex').toUpperCase(),
    sheet_sha256: base.sheet_sha256, report_sha256: createHash('sha256').update(original).digest('hex') }
  const parity = { surface, hash_algorithm: pin.artifact_hash_algorithm, aggregate_matches_release: true,
    aggregate: pin.skills_tree_aggregate_sha256, release_aggregate: pin.skills_tree_aggregate_sha256,
    file_count: 330, skill_count: 35, per_skill_match_count: 35, per_skill_mismatches: [] }
  const machine = { schema_version: 1, release, host: 'LORIMER', mode: 'sync', status: 'blocked',
    assets: { asset_count: 72, checksum_count: 71, mismatches: 0 },
    run_id: run, asked_by: base.asked_by, started_at_utc: now, completed_at_utc: now, canaries_requested: true,
    manifest_sha256: base.manifest_sha256, unmeasured_surfaces: [],
    surfaces: [{ surface, client: 'codex', install: 'applied', parity, canaries: evidence,
      deployment_record: installPath, rollback_directory: backup }] }
  mkdirSync(join(scratch, 'state/machine-runs'))
  const machinePath = join(scratch, `state/machine-runs/${release}-lorimer.json`)
  const read = () => readSurfaceCanary(surface, deployment, { root: scratch, sheet })
  const saved = join(scratch, linked)
  writeFileSync(saved, original)
  writeFileSync(machinePath, JSON.stringify(machine))
  assert.equal(read().verdict, 'failed')
  for (const change of [
    { canaries: { ...evidence, submission_sha256: undefined } }, { manifest_sha256: 'F'.repeat(64) },
    { deployment_record: installPath.replace(surface, 'cursor-primary') }, { rollback_directory: backup + '-copy' },
    { canaries: { ...evidence, report: linked.replace(surface, 'claude-code-user') } }, { simulated: true },
  ]) {
    writeFileSync(machinePath, JSON.stringify({ ...machine, surfaces: [{ ...machine.surfaces[0], ...change }] }))
    assert.equal(read().verdict, 'invalid')
  }
  for (const bad of [{ mode: 'other' }, { simulated: true }, { test_only: true }, { verified: false },
    { assets: undefined }, { assets: { ...machine.assets, mismatches: 1 } }, { assets: { ...machine.assets, checksum_count: 0 } },
    { resumed_from: run }, { run_id: 'bad' }, { unmeasured_surfaces: [surface] },
    { unmeasured_surfaces: undefined }, { started_at_utc: '2020-01-01T00:00:00Z' }, { surfaces: [...machine.surfaces, ...machine.surfaces] }]) {
    writeFileSync(machinePath, JSON.stringify({ ...machine, ...bad }))
    assert.equal(read().verdict, 'invalid')
  }
  writeFileSync(machinePath, JSON.stringify(machine))
  const manual = { ...base, ran_by: 'Operator fixture', run_id: undefined, checked_at_utc: undefined }
  for (const replacement of [base, manual]) {
    assert.equal(check(replacement).verdict, 'partial')
    writeFileSync(saved, JSON.stringify({ ...replacement, ...recordFields(check(replacement)) }))
    assert.equal(read().verdict, 'invalid')
    assert.equal(read().report, null)
  }
  rmSync(machinePath)
  assert.equal(read().verdict, 'invalid')
  writeFileSync(saved, original)
  writeFileSync(machinePath, JSON.stringify(machine))
  assert.equal(read().verdict, 'failed')
  const later = new Date(Date.parse(now) + 10000)
  const laterRun = later.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z'
  const follow = { ...structuredClone(base), run_id: laterRun, ran_at: later.toISOString().slice(0, 10), checked_at_utc: later.toISOString() }
  Object.assign(find(follow), repeat([other, good, good], 1, 2))
  const snapshot = { release, status: 'failed', focus: focusCase(sheet, id), clients: [
    { surface, name: 'Codex', route: 'failed', install: { status: 'verified' }, run: read().run, details: [{ id, failed: true }] },
  ] }
  const compare = (item) => {
    writeFileSync(path, JSON.stringify(item))
    return compareFollowUp(snapshot, path, later)
  }
  for (const bad of [base, manual, { ...follow, surface: 'claude-code-user' }, { ...follow, run_id: run },
    { ...follow, results: follow.results.slice(0, 3) }, { ...follow, verified: 'false' }, { ...follow, sheet_sha256: '0'.repeat(64) }]) {
    assert.equal(compare(bad).status, 'invalid')
  }
  if (sheet.source_commit) {
    const check = compare(follow)
    assert.equal(check.status, 'comparison-only')
    assert.equal(check.receipt.status, 'submission-only')
    assert.equal(check.verdict, 'partial')
    const detail = check.details.find((d) => d.id === id)
    assert.equal(detail.matches, 2)
    assert.equal(detail.attempts.length, 3)
    assert.equal(detail.attempts[0].loaded[0], 'krish-principles')
    const dir = join(scratch, 'diagnostic run')
    const records = join(dir, 'canary-records')
    const submission = join(dir, `canary-submission-${surface}.json`)
    const derived = join(records, `${release}-${surface}.json`)
    const ledger = join(dir, 'run.json')
    mkdirSync(records, { recursive: true })
    const v = assessCanary(follow, { sheet, submission: true, now: later })
    const record = JSON.stringify({ ...follow, ...recordFields(v) })
    writeFileSync(submission, JSON.stringify(follow))
    writeFileSync(derived, record)
    // A new registration has no machine receipts yet. Keep the original
    // failure and the follow-up on the same isolated three-client host.
    const sources = { root: scratch, inventory: {
      latest_approved_release: pin, surface_deployments: { [surface]: deployment },
    } }
    const receipt = structuredClone(machine)
    const originalInstall = JSON.parse(readFileSync(join(scratch, installPath)))
    for (const [name, client] of [['claude-code-user', 'claude'], ['cursor-primary', 'cursor']]) {
      const target = `C:/fixture/.${client}/skills`
      const rollback = `${target}.harness-backups/${name}/${release}-${run}-0123abcd`
      writeFileSync(join(scratch, `state/deployments/${release}-${name}.json`), JSON.stringify({
        ...originalInstall, surface_id: name, target, backup_directory: rollback,
      }))
      receipt.surfaces.push({ surface: name, client, install: 'already-current', rollback_directory: rollback,
        parity: { ...parity, surface: name }, canaries: { surface: name, client, status: 'manual-required' } })
    }
    const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')
    const client = receipt.surfaces.find((row) => row.surface === surface)
    delete client.deployment_record
    client.install = 'already-current'
    client.canaries = { surface, client: 'codex', status: v.verdict, sheet_sha256: sheet.sheet_sha256,
      report: derived, results: follow.results, report_sha256: digest(derived), submission_sha256: digest(submission).toUpperCase() }
    Object.assign(receipt, { run_id: laterRun, mode: 'canary-only', status: 'partial',
      started_at_utc: later.toISOString(), completed_at_utc: later.toISOString(), pull_request_enabled: false,
      unmeasured_surfaces: receipt.surfaces.map((s) => s.surface) })
    writeFileSync(ledger, JSON.stringify(receipt))
    const paired = () => compareFollowUp(snapshot, dir, later, sources)
    assert.equal(paired().receipt?.status, 'paired')
    rmSync(machinePath)
    assert.equal(paired().status, 'invalid')
    writeFileSync(machinePath, JSON.stringify(machine))
    assert.equal(paired().receipt?.status, 'paired')
    assert.equal(compareFollowUp(snapshot, derived, later).status, 'invalid')
    for (const file of [derived, submission, ledger]) {
      const data = readFileSync(file)
      writeFileSync(file, file === ledger ? JSON.stringify({ ...receipt, run_id: run }) : Buffer.concat([data, Buffer.from(' ')]))
      assert.equal(paired().status, 'invalid')
      assert.deepEqual(readFileSync(saved), original)
      writeFileSync(file, data)
      assert.equal(paired().receipt?.status, 'paired')
    }
    rmSync(ledger)
    assert.equal(paired().status, 'invalid')
    const noControl = structuredClone(follow)
    Object.assign(find(noControl, neg), repeat([missing, missing, missing], 0, 0))
    assert.equal(compare(noControl).details.find((d) => d.id === neg).outcome, 'unmeasured')
    const failure = { ...other, id: 'verification-trigger-001' }
    Object.assign(find(noControl, failure.id), repeat([failure, failure, failure], 0, 0))
    assert.equal(compare(noControl).verdict, 'failed')
  } else assert.equal(compare(follow).status, 'invalid')
  assert.deepEqual(readFileSync(saved), original)
  assert.equal(read().verdict, 'failed')
  writeFileSync(path, JSON.stringify(failed))
  rmSync(ledger)
  checked(record, 1)
  assert.deepEqual(readFileSync(ledger), prior)
  writeFileSync(path, JSON.stringify(base))
  checked(record, 2)
  checked(['--sheet', '--out', report], 2)
  assert.deepEqual(readFileSync(ledger), prior)
  assert.deepEqual(readFileSync(report), original)
  const claude = { ...failed, surface: 'claude-code-user', client: 'claude' }
  writeFileSync(path, JSON.stringify(claude))
  const interrupted = ['--verify-interrupted', path, '--run-id', run]
  if (sheet.source_commit) {
    assert.match(checked(interrupted, 1).stdout, /CANARY_VERIFIED .* failed/)
  } else {
    // A shallow checkout can describe the failure, but must refuse recovery.
    const git = (...args) => spawnSync('git', ['--no-replace-objects', ...args], {
      cwd: HARNESS, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' }, encoding: 'utf8',
    })
    assert.equal(git('rev-parse', '--is-shallow-repository').stdout.trim(), 'true')
    assert.notEqual(git('cat-file', '-e', pin.source_commit).status, 0)
    const blocked = checked(interrupted, 2)
    assert.match(blocked.stderr, /The approved source is unavailable/)
    assert.doesNotMatch(blocked.stdout, /CANARY_VERIFIED/)
  }
  assert.deepEqual(JSON.parse(readFileSync(path)), claude)
  checked(['--verify-interrupted', path, '--run-id', '20010101T000000Z'], 2)
  for (const input of ['{"private":', prior.toString().trimEnd(), prior.toString() + prior.toString()]) {
    writeFileSync(ledger, input)
    checked(record, 2)
    assert.equal(readFileSync(ledger, 'utf8'), input)
    assert.equal(existsSync(join(out, `${release}-claude-code-user.json`)), false)
  }
  writeFileSync(ledger, prior)
  mkdirSync(join(out, '.canary-record.lock'))
  checked(record, 2)
  assert.deepEqual(readFileSync(ledger), prior)
  writeFileSync(path, '{"private":"DO_NOT_PRINT_FIXTURE","private":')
  assert.doesNotMatch(checked(['--verify', path], 2).stderr, /DO_NOT_PRINT_FIXTURE/)
} finally { rmSync(scratch, { recursive: true, force: true }) }

const text = statusText({
  release, status: 'invalid', issues: ['No valid input.'], clients: [], cloud: [], clocks: [],
  corrections: { current: null, week: date, reason: 'No authenticated reading.' },
}, 30)
assert.ok(text.startsWith('INVALID') && text.includes('UNKNOWN') && text.split('\n').every((line) => line.length <= 30))
const client = {
  name: 'Codex', surface: 'codex-current', route: 'failed', install: { status: 'verified', skills: 35 },
  report: 'state/canaries/fixture-codex-current.json', date, failures: ['a'], details: [
    { id: neg, outcome: 'matched', attempts: [{ loaded: [], outcome: 'not-fired' }] },
    { id, failed: true, attempts: [{ loaded: ['krish-principles'] }] },
  ],
}
for (const width of [20, 26, 32, 40, 65, 66, 80, 120]) {
  const output = statusText({ release, status: 'failed', issues: [], clients: [client], cloud: [], clocks: [],
    corrections: { current: null, week: date, reason: 'Unknown.' }, focus: focusCase(sheet, neg) }, width)
  assert.ok(output.split('\n').every((line) => line.length <= width))
  assert.ok(output.replaceAll('\n', '').includes(client.report))
  assert.ok(output.indexOf('MATCHED') < output.indexOf('NEXT CHECK'))
  for (const [status, keep] of [['paired', 'complete run folder'], ['submission-only', 'later submission']]) {
    const summary = statusText({ release, status: 'failed', issues: [], clients: [client], cloud: [], clocks: [],
      corrections: { current: null, week: date, reason: 'Unknown.' }, focus: focusCase(sheet, neg),
      comparison: { status: 'comparison-only', receipt: { status }, name: 'Codex', checked: now,
        verdict: 'partial', cases: sheet.cases.length, details: [] } }, width)
    assert.ok(summary.split('\n').every((line) => line.length <= width))
    assert.ok(summary.replace(/\s+/g, ' ').includes(`Keep the original report and the ${keep}.`))
  }
}
console.log(`CANARY EVIDENCE OK. ${refusals} refusals, majority, partial coverage, interrupted recovery and replay.`)
