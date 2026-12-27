#!/usr/bin/env node
/**
 * Automatic registration must produce exactly what a hand registration did:
 * the PC's approval gate finds the release, the coherence validator passes,
 * CURRENT.md renders, the aggregate is the one the installer computes, and a
 * verified install moves its surface onto the release. Everything runs on a
 * copy of the live registry, so a drift in its layout fails here first.
 */

import { createHash } from 'node:crypto'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { approvedBlock, approvedRelease, changedSkills, getBlock, reconcileDeployments, registerRelease, scalar, skillsAggregate } from './register-release.mjs'
import { parseYaml } from './lib/yaml.mjs'
import { validateReleaseCoherence } from './validate-release-coherence.mjs'
// Exercise the report contract on every registration check, including the
// interval between publication and the first machine report.
import './test-canary-evidence.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}

const live = readFileSync(join(HARNESS, 'state/skill-registry.yaml'), 'utf8')
const oldLatest = scalar(getBlock(live, 'latest_approved_release'), 'release_id')
const oldPrevious = scalar(getBlock(live, 'previous_published_release'), 'release_id')
const before = parseYaml(live)
const skills = Object.keys(before.surface_deployments).length ? ['apify', 'krish-build'] : []
const manifest = {
  release_id: 'v2099.01.01.1',
  source_commit: scalar(getBlock(live, 'latest_approved_release'), 'source_commit'),
  built_at_utc: '2099-01-01T00:00:00.4123456Z',
  validation: 'passed',
  working_tree: 'clean',
  skills: skills.map((name, i) => ({ name, source_skill_sha256: i ? 'B'.repeat(64) : 'A'.repeat(64) })),
}
const previous = { skills: [{ name: 'apify', source_skill_sha256: 'A'.repeat(64) }, { name: 'krish-build', source_skill_sha256: 'C'.repeat(64) }] }
test('changed skills are the ones whose source bytes moved', JSON.stringify(changedSkills(manifest, previous)) === '["krish-build"]')

const out = registerRelease(live, { manifest, manifestSha: 'D'.repeat(64), publishedAt: '2099-01-01T00:00:00Z', aggregate: 'E'.repeat(64), changed: ['krish-build'], today: '2099-01-01' })
const after = parseYaml(out)
test('the new release is latest, approved by Krish under the standing ruling', after.latest_approved_release.release_id === 'v2099.01.01.1' && after.latest_approved_release.approved_by === 'Krish Raja' && /2026-10-15/.test(after.latest_approved_release.approval_basis))
test('the old latest becomes the rollback baseline, the old rollback becomes superseded', after.previous_published_release.release_id === oldLatest && after.superseded_approved_release.release_id === oldPrevious && after.previous_published_release.status === 'immediate-immutable-rollback-baseline')
test('the release coherence validator passes on the result', validateReleaseCoherence(after).length === 0)
test('every surface behind says what it waits for', Object.values(after.surface_deployments).every((d) => /awaiting|stale/.test(d.status)) && after.surface_deployments['claude-cloud'].status.startsWith('stale-manual-cloud-upload-required'))
test('the second Claude account waits for a manual upload, never an automatic install, and keeps its unknown release', after.surface_deployments['claude-secondary-cloud'].status === 'stale-manual-cloud-upload-required-for-v2099.01.01.1' && after.surface_deployments['claude-secondary-cloud'].release_id === null)
test('nothing outside the release blocks and statuses changed', (() => {
  const strip = (t) => t.split('\n').filter((l) => !/^\s+status:/.test(l)).join('\n')
  for (const key of ['release_policy', 'production_active', 'canonical', 'deployed_release']) if (getBlock(strip(live), key) !== getBlock(strip(out), key)) return false
  return true
})())
test('the PC approval gate would find the release and its approver', (() => {
  const block = getBlock(out, 'latest_approved_release')
  return scalar(block, 'release_id') === 'v2099.01.01.1' && scalar(block, 'approved_by') === 'Krish Raja'
})())
let threw = false
try { registerRelease(out, { manifest, manifestSha: 'D'.repeat(64), publishedAt: 'x', aggregate: 'E', changed: [], today: 'x' }) } catch { threw = true }
test('the same release is never registered twice', threw)
threw = false
try { registerRelease(live, { manifest: { ...manifest, validation: 'failed' }, manifestSha: 'D', publishedAt: 'x', aggregate: 'E', changed: [], today: 'x' }) } catch { threw = true }
test('a manifest without a passed, clean build is refused', threw)
for (const [built_at_utc, fraction] of [[undefined], ['2098-02-29T23:59:00Z'], ['2099-01-01T00:00:01Z'],
  ['2099-01-01T00:00:00.0000002Z', '.0000001']]) {
  let rejected = false
  try {
    registerRelease(live, { manifest: { ...manifest, built_at_utc }, manifestSha: 'D'.repeat(64),
      publishedAt: `2099-01-01T00:00:00${fraction || ''}Z`, aggregate: 'E'.repeat(64), changed: [], today: '2099-01-01' })
  } catch (e) { rejected = /build time/.test(e.message) }
  test(`refuses missing, invalid or post-publication build time (${built_at_utc})`, rejected)
}
const rotate = (release_id, publishedAt) => registerRelease(out, {
  manifest: { ...manifest, built_at_utc: '2098-12-31T23:58:59Z', release_id }, manifestSha: 'D'.repeat(64), publishedAt,
  aggregate: 'E'.repeat(64), changed: [], today: '2099-01-03',
})
for (const [name, candidate, time] of [
  ['an older version', 'v2098.12.31.6', '2099-01-01T00:01:00Z'],
  ['a stale publication time', 'v2099.01.01.2', '2098-12-31T23:59:59Z'],
  ['a future publication date', 'v2099.01.01.2', '2099-01-04T00:00:00Z'],
  ['an impossible date', 'v2099.02.29.2', '2099-01-02T00:00:00Z'],
]) {
  let blocked = false
  try { rotate(candidate, time) } catch { blocked = true }
  test(`refuses ${name} before rotating the rollback targets`, blocked)
}
const tenth = rotate('v2099.01.01.10', '2099-01-01T00:01:00Z')
test('a tenth build sorts after the first', parseYaml(tenth).latest_approved_release.release_id === 'v2099.01.01.10')

const root = mkdtempSync(join(tmpdir(), 'register-'))
const ambiguous = join(root, 'ambiguous.json'), copy = join(root, 'registry.yaml')
writeFileSync(ambiguous, '{"validation":"failed","validation":"passed"}')
writeFileSync(copy, live)
const attempt = spawnSync(process.execPath, [join(HARNESS, 'scripts/register-release.mjs'),
  '--registry', copy, '--manifest', ambiguous, '--published-at', '2099-01-01T00:00:00Z'], { encoding: 'utf8' })
test('conflicting manifest keys leave the registry intact', attempt.status !== 0 &&
  attempt.stderr.includes('duplicate fields') && readFileSync(copy, 'utf8') === live)
mkdirSync(join(root, 'state/deployments'), { recursive: true })
const claudePath = join(root, 'state/deployments/v2099.01.01.1-claude-code-user.json')
const paths = (client, surface) => ({
  target: `/fixture/.${client}/skills`,
  backup_directory: `/fixture/.${client}/skills.harness-backups/${surface}/${manifest.release_id}-20990102T083000Z-0123abcd`,
})
const receipt = {
  ...paths('claude', 'claude-code-user'),
  schema_version: 1, release_id: manifest.release_id, surface_id: 'claude-code-user', source_commit: manifest.source_commit,
  result: 'installed-and-hash-verified', deployed_at_utc: '2099-01-02T08:31:00Z', manifest_sha256: 'D'.repeat(64),
  artifact_hash_algorithm: 'sha256-path-nul-file-sha256-ordinal-v1',
  skills: manifest.skills.map((s) => ({ name: s.name, installed_sha256: s.source_skill_sha256, package_sha256: 'C'.repeat(64) })),
}
writeFileSync(claudePath, JSON.stringify(receipt))
writeFileSync(join(root, 'state/deployments/v2099.01.01.1-codex-current.json'), JSON.stringify({ release_id: 'v2099.01.01.1', result: 'halted-unknown-drift' }))
writeFileSync(join(root, 'state/heartbeats.json'), JSON.stringify({ 'harness-sync-lorimer': { last_run: '2099-01-02T08:40:00Z', status: 'ok', release: 'v2099.01.01.1' }, 'harness-sync-surface': { last_run: '2099-01-02T08:40:00Z', status: 'blocked', release: 'v2099.01.01.1' } }))
const tree = { aggregate: 'E'.repeat(64), files: 7, bySkill: Object.fromEntries(manifest.skills.map((s) => [s.name, s.source_skill_sha256])) }
const opts = { root, now: new Date('2099-01-02T08:41:00Z'), aggregateFor: () => tree }
const rec = reconcileDeployments(out, opts)
const hbOnly = parseYaml(rec.text).surface_deployments['cursor-primary']
test('without a committed record, an ok heartbeat for the release counts, and says it is weaker evidence', hbOnly.release_id === 'v2099.01.01.1' && hbOnly.status === 'current-reported-by-machine-heartbeat-install-record-not-committed')
test('a blocked heartbeat moves nothing', parseYaml(rec.text).surface_deployments['codex-surface-07a67cda9f99'].status.startsWith('awaiting'))
const reconciled = parseYaml(rec.text)
// The surface's own release before the reconcile, not the latest approved one:
// a surface can lag more than one release behind.
const ccuBefore = parseYaml(out).surface_deployments['claude-code-user'].release_id
const ccu = reconciled.surface_deployments['claude-code-user']
test('a verified install moves its surface onto the release; a refused one stays awaiting', rec.updated.includes('claude-code-user') && !rec.updated.includes('codex-current') && ccu.release_id === 'v2099.01.01.1' && ccu.status === 'current-installed-hash-verified-automatic-install' && ccu.previous_release === ccuBefore && reconciled.surface_deployments['codex-current'].status.startsWith('awaiting'))
test('the reconciled registry is still coherent', validateReleaseCoherence(reconciled).length === 0)

test('a reported release inherits no prior counts, hashes or deployment date', !hbOnly.per_skill_hashes_exact && !hbOnly.installed_file_count &&
  !hbOnly.installed_ordinal_aggregate_sha256 && !hbOnly.deployed_at_utc && !hbOnly.deployed_at)
test('a stale success cannot promote an awaiting surface', !reconcileDeployments(out, { ...opts, now: new Date('2099-01-04T08:40:01Z') }).updated.includes('cursor-primary'))
test('a future success cannot promote an awaiting surface', !reconcileDeployments(out, { ...opts, now: new Date('2099-01-02T08:34:59Z') }).updated.includes('cursor-primary'))
writeFileSync(join(root, 'state/deployments/v2099.01.01.1-cursor-primary.json'),
  JSON.stringify({ ...receipt, ...paths('cursor', 'cursor-primary'), surface_id: 'cursor-primary' }))
const upgraded = reconcileDeployments(rec.text, opts)
test('a later exact receipt replaces only the weak report', upgraded.updated.join() === 'cursor-primary' &&
  parseYaml(upgraded.text).surface_deployments['cursor-primary'].per_skill_hashes_exact === 2)
test('an identical replay makes no changes', reconcileDeployments(upgraded.text, opts).text === upgraded.text)
const latePath = `state/canaries/${manifest.release_id}-cursor-primary.json`
mkdirSync(join(root, 'state/canaries'))
writeFileSync(join(root, latePath), JSON.stringify({ verdict: 'failed' }))
const late = reconcileDeployments(upgraded.text, opts)
const cursor = (text) => parseYaml(text).surface_deployments['cursor-primary']
test('a later report is discoverable without changing installed facts or accepting its verdict',
  late.updated.join() === 'cursor-primary' && cursor(late.text).evidence[0] === latePath &&
  cursor(late.text).previous_release === cursor(upgraded.text).previous_release &&
  cursor(late.text).deployed_at_utc === cursor(upgraded.text).deployed_at_utc)
test('a later report is linked only once', reconcileDeployments(late.text, opts).text === late.text)
const cursorReceipt = join(root, 'state/deployments/v2099.01.01.1-cursor-primary.json')
const validCursor = readFileSync(cursorReceipt)
writeFileSync(cursorReceipt, JSON.stringify({ ...JSON.parse(validCursor), skills: [] }))
const conflict = reconcileDeployments(upgraded.text, opts)
test('a later report cannot bypass a changed installation record', !conflict.updated.includes('cursor-primary') &&
  conflict.refused.some((row) => row.surface === 'cursor-primary'))
writeFileSync(cursorReceipt, validCursor)
for (const [label, edit] of Object.entries({
  'negative status substring': { result: 'not-hash-verified' }, 'different client': { surface_id: 'codex-current' },
  'missing target': { target: undefined }, 'foreign target': { target: '/fixture/.cursor/skills' },
  'foreign backup': { backup_directory: paths('codex', 'codex-current').backup_directory },
  'foreign profile': { ...paths('claude', 'claude-code-user'), target: '/another/.claude/skills' },
  'ambiguous path': { target: '/fixture/subfolder/../.claude/skills' }, 'simulation': { simulated: true },
  'wrong commit': { source_commit: 'a'.repeat(40) }, 'different manifest': { manifest_sha256: 'E'.repeat(64) },
  'wrong date': { deployed_at_utc: '2099-02-31T00:00:00Z' }, 'before publication': { deployed_at_utc: '2098-12-31T23:59:59Z' },
  'future install': { deployed_at_utc: '2099-01-04T00:00:00Z' }, 'partial install': { skills: receipt.skills.slice(1) },
  'duplicate skill': { skills: [receipt.skills[0],receipt.skills[0]] },
  'wrong skill hash': { skills: [{ ...receipt.skills[0], installed_sha256: 'F'.repeat(64) }, receipt.skills[1]] },
  'invalid package hash': { skills: [{ ...receipt.skills[0], package_sha256: null }, receipt.skills[1]] },
  'malformed receipt': null, 'wrong aggregate': {},
})) {
  writeFileSync(claudePath, edit === null ? '{invalid' : JSON.stringify({ ...receipt, ...edit }))
  const result = reconcileDeployments(out, label === 'wrong aggregate' ? { ...opts, aggregateFor: () => ({ ...tree, aggregate: 'F'.repeat(64) }) } : opts)
  test(`refuses ${label} even under a healthy clock`, !result.updated.includes('claude-code-user') &&
    result.refused.some((r) => r.surface === 'claude-code-user'))
}

// The nightly job used to read only the receipt of the latest release. When a
// newer release was registered between an install and that night's run, the
// install was lost. The newest receipt that proves itself now counts, on the
// approval Git kept, up to the latest release.
{
  writeFileSync(claudePath, JSON.stringify(receipt))
  const next = { ...manifest, release_id: 'v2099.01.02.1', built_at_utc: '2099-01-02T09:00:00.0000000Z' }
  const waiting = registerRelease(out, { manifest: next, manifestSha: 'A'.repeat(64), publishedAt: '2099-01-02T09:30:00Z', aggregate: 'B'.repeat(64), changed: [], today: '2099-01-02' })
  const approvals = { [manifest.release_id]: approvedBlock(out) }
  const asked = []
  const older = { ...opts, now: new Date('2099-01-02T10:00:00Z'), approvalFor: (id) => { asked.push(id); return approvals[id] || null } }
  const surface = (text, name = 'claude-code-user') => parseYaml(text).surface_deployments[name]
  const claudeOnly = (r) => r.updated.includes('claude-code-user')

  const kept = reconcileDeployments(waiting, older)
  const row = surface(kept.text)
  test('an install recorded after a newer release was registered is kept', claudeOnly(kept) && row.release_id === 'v2099.01.01.1' &&
    row.source_commit === manifest.source_commit && row.deployed_at_utc === '2099-01-02T08:31:00Z' && row.deployed_at === '2099-01-02' &&
    row.installed_skill_count === 2 && row.installed_file_count === 7 && row.installed_ordinal_aggregate_sha256 === 'E'.repeat(64) &&
    row.previous_release === ccuBefore && JSON.stringify(row.evidence) === '["state/deployments/v2099.01.01.1-claude-code-user.json"]')
  test('the client still waits for the latest release', row.status === 'awaiting-automatic-install-of-v2099.01.02.1')
  test('the register stays coherent with a client between two releases', validateReleaseCoherence(parseYaml(kept.text)).length === 0)
  test('an unreadable or halted receipt for an older release is named, and stops no other client', kept.updated.includes('cursor-primary') &&
    !kept.updated.includes('codex-current') && !kept.refused.length && kept.passedOver.some((r) => r.surface === 'codex-current' && r.release === 'v2099.01.01.1'))
  test('a second look at the same older receipt changes nothing', (() => {
    const again = reconcileDeployments(kept.text, older)
    return again.text === kept.text && !again.updated.length
  })())
  test('a release on record is never replaced by an older one', (() => {
    const back = reconcileDeployments(waiting.replace(/^(  claude-code-user:\n    release_id: ).*$/m, '$1v2099.01.01.2'), older)
    return !claudeOnly(back) && surface(back.text).release_id === 'v2099.01.01.2'
  })())
  for (const [label, edit, approval] of [
    ['a receipt with the wrong manifest', { manifest_sha256: 'F'.repeat(64) }, approvals[manifest.release_id]],
    ['a receipt installed before its release was published', { deployed_at_utc: '2098-12-31T23:59:59Z' }, approvals[manifest.release_id]],
    ['a receipt whose approval is not in Git', {}, null],
    ['a receipt whose approval belongs to another release', {}, { ...approvals[manifest.release_id], release_id: 'v2099.01.01.9' }],
    ['a receipt whose approval names nobody', {}, { ...approvals[manifest.release_id], approved_by: null }],
  ]) {
    writeFileSync(claudePath, JSON.stringify({ ...receipt, ...edit }))
    const r = reconcileDeployments(waiting, { ...older, approvalFor: () => approval })
    test(`${label} moves nothing and is named`, !claudeOnly(r) && JSON.stringify(surface(r.text)) === JSON.stringify(surface(waiting)) &&
      r.passedOver.some((p) => p.surface === 'claude-code-user' && p.release === 'v2099.01.01.1' && p.reason))
  }
  writeFileSync(claudePath, '{invalid')
  test('an unreadable older receipt moves nothing and is named', (() => {
    const r = reconcileDeployments(waiting, older)
    return !claudeOnly(r) && r.passedOver.some((p) => p.surface === 'claude-code-user' && /Unreadable/.test(p.reason))
  })())
  writeFileSync(claudePath, JSON.stringify(receipt))
  // Other receipts for the same client, each for its own release and time.
  const receiptFile = (id) => join(root, `state/deployments/${id}-claude-code-user.json`)
  const installOf = (id, time) => writeFileSync(receiptFile(id), JSON.stringify({ ...receipt, release_id: id, deployed_at_utc: time,
    backup_directory: receipt.backup_directory.replace(manifest.release_id, id) }))
  const approveAll = { ...older, approvalFor: (id) => ({ ...approvals[manifest.release_id], release_id: id }) }
  installOf('v2099.01.01.9', '2099-01-02T08:45:00Z')
  installOf('v2099.01.01.10', '2099-01-02T08:50:00Z')
  test('the newest of several older receipts counts, by number and never by spelling', surface(reconcileDeployments(waiting, approveAll).text).release_id === 'v2099.01.01.10')
  test('an install made before the recorded one is skipped and a later one still counts', (() => {
    installOf('v2099.01.01.10', '2099-01-02T08:31:00Z')
    const r = reconcileDeployments(waiting.replace(/^(  claude-code-user:\n    release_id: ).*$/m, '$1v2098.12.30.1')
      .replace(/^(  claude-code-user:\n(?:    .*\n|      .*\n)*?    deployed_at_utc: ).*$/m, '$12099-01-02T08:40:00Z'), approveAll)
    return surface(r.text).release_id === 'v2099.01.01.9' && !r.passedOver.some((p) => p.surface === 'claude-code-user')
  })())
  for (const [kind, spoil, approvalFor] of [
    ['unreadable', () => writeFileSync(receiptFile('v2099.01.01.10'), '{invalid'), approveAll.approvalFor],
    ['unapproved', () => installOf('v2099.01.01.10', '2099-01-02T08:50:00Z'), (id) => id === 'v2099.01.01.10' ? null : approveAll.approvalFor(id)],
    ['unproved', () => installOf('v2099.01.01.10', '2098-12-31T08:50:00Z'), approveAll.approvalFor],
  ]) {
    spoil()
    const r = reconcileDeployments(waiting, { ...approveAll, approvalFor })
    test(`an ${kind} newest receipt is named and the good one before it still counts`, surface(r.text).release_id === 'v2099.01.01.9' &&
      r.passedOver.some((p) => p.surface === 'claude-code-user' && p.release === 'v2099.01.01.10'))
  }
  rmSync(receiptFile('v2099.01.01.9')); rmSync(receiptFile('v2099.01.01.10'))
  installOf('v2099.01.03.1', '2099-01-02T08:50:00Z')
  test('a receipt for a release after the latest approved one is not counted', surface(reconcileDeployments(waiting, approveAll).text).release_id === 'v2099.01.01.1')
  rmSync(receiptFile('v2099.01.03.1'))
  writeFileSync(receiptFile('v2099.02.30.1'), JSON.stringify(receipt))
  test('a receipt named after an impossible date stops nothing', claudeOnly(reconcileDeployments(waiting, older)))
  rmSync(receiptFile('v2099.02.30.1'))
  const recorded = (id, time) => waiting.replace(/^(  claude-code-user:\n    release_id: ).*$/m, `$1${id}`)
    .replace(/^(  claude-code-user:\n(?:    .*\n|      .*\n)*?    deployed_at_utc: ).*$/m, `$1${time}`)
  test('a client whose release is unknown takes the newest proved install', (() => {
    const r = reconcileDeployments(recorded('null', 'null'), older)
    return claudeOnly(r) && surface(r.text).release_id === 'v2099.01.01.1' && surface(r.text).previous_release === null
  })())
  // Krish put the client back on an older release after the newer install.
  test('an earlier install never replaces a later rollback', (() => {
    const back = recorded('v2098.12.30.1', '2099-01-02T08:40:00Z')
    const r = reconcileDeployments(back, older)
    return surface(back).deployed_at_utc === '2099-01-02T08:40:00Z' && !claudeOnly(r) && surface(r.text).release_id === 'v2098.12.30.1' &&
      claudeOnly(reconcileDeployments(recorded('v2098.12.30.1', '2099-01-02T08:20:00Z'), older))
  })())
  test('a source commit that is not in this checkout counts nothing and is named', (() => {
    const r = reconcileDeployments(waiting, { ...older, aggregateFor: () => { throw new Error('missing commit') } })
    return !claudeOnly(r) && r.passedOver.some((p) => p.surface === 'claude-code-user')
  })())
  mkdirSync(join(root, 'state/canaries'), { recursive: true })
  const oldReport = join(root, 'state/canaries/v2099.01.01.1-claude-code-user.json')
  writeFileSync(oldReport, JSON.stringify({ verdict: 'failed' }))
  test('the client report of the older release is linked beside its install', surface(reconcileDeployments(waiting, older).text).evidence[0] === 'state/canaries/v2099.01.01.1-claude-code-user.json')
  rmSync(oldReport)
  // The clock reported the release first, a newer release was registered, and
  // only then did the exact receipt arrive.
  test('a late exact receipt completes a release the clock alone had reported', (() => {
    const clockOnly = surface(rec.text, 'cursor-primary')
    const later = registerRelease(rec.text, { manifest: next, manifestSha: 'A'.repeat(64), publishedAt: '2099-01-02T09:30:00Z', aggregate: 'B'.repeat(64), changed: [], today: '2099-01-02' })
    const r = reconcileDeployments(later, older)
    const done = surface(r.text, 'cursor-primary')
    return !clockOnly.deployed_at_utc && r.updated.includes('cursor-primary') && done.release_id === 'v2099.01.01.1' &&
      done.installed_skill_count === 2 && done.previous_release === clockOnly.previous_release && done.status.startsWith('awaiting-')
  })())
  test('the clock for the latest release still counts before an older receipt', (() => {
    writeFileSync(join(root, 'state/heartbeats.json'), JSON.stringify({ 'harness-sync-lorimer': { last_run: '2099-01-02T09:50:00Z', status: 'ok', release: 'v2099.01.02.1' } }))
    return surface(reconcileDeployments(waiting, older).text).release_id === 'v2099.01.02.1'
  })())

  // The command itself, in a real repository with real skill files, dates in
  // the past and nothing passed in. The register keeps only the last three
  // approvals, so the older one has to come from the commit that wrote it.
  const repo = join(root, 'history')
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args], { cwd: repo, stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim()
  const registry = join(repo, 'state/skill-registry.yaml')
  const commitAs = (text, subject, body = []) => {
    writeFileSync(registry, text)
    git('add', '-A'); git('commit', '--quiet', '--allow-empty', '-m', subject, ...body.flatMap((line) => ['-m', line]))
  }
  mkdirSync(join(repo, 'state/deployments'), { recursive: true })
  for (const name of skills) { mkdirSync(join(repo, 'skills', name), { recursive: true }); writeFileSync(join(repo, 'skills', name, 'SKILL.md'), `# ${name}\n`) }
  cpSync(join(HARNESS, 'scripts/lib'), join(repo, 'scripts/lib'), { recursive: true })
  cpSync(join(HARNESS, 'scripts/register-release.mjs'), join(repo, 'scripts/register-release.mjs'))
  git('init', '--quiet', '--initial-branch=main'); git('add', '-A'); git('commit', '--quiet', '-m', 'skills')
  const source = git('rev-parse', 'HEAD')
  const real = skillsAggregate(source, { root: repo })
  const past = (text) => text.replaceAll('2099', '2001').replaceAll(manifest.source_commit, source).replaceAll('E'.repeat(64), real.aggregate)
    .replace(/^(  (?:claude-code-user|codex-current):\n    release_id: ).*$/gm, '$1v2000.01.01.1')
    .replace(/^(  (?:claude-code-user|codex-current):\n(?:    .*\n|      .*\n)*?    deployed_at_utc: ).*$/gm, '$12000-01-01T00:00:00Z')
  commitAs(past(out), 'release: register v2001.01.01.1')
  commitAs(past(waiting), 'release: register v2001.01.02.1', ['release: register v2001.01.01.1'])
  commitAs(`${past(waiting)}\n`, 'release: register v2001.01.01.3')
  const pastReceipt = JSON.parse(past(JSON.stringify(receipt)))
  pastReceipt.skills = pastReceipt.skills.map((one) => ({ ...one, installed_sha256: real.bySkill[one.name] }))
  writeFileSync(join(repo, 'state/deployments/v2001.01.01.1-claude-code-user.json'), JSON.stringify(pastReceipt))
  writeFileSync(join(repo, 'state/deployments/v2001.01.01.1-codex-current.json'), '{invalid')
  const command = spawnSync(process.execPath, [join(repo, 'scripts/register-release.mjs'), '--reconcile-deployments'], { cwd: repo, encoding: 'utf8' })
  const written = surface(readFileSync(registry, 'utf8'))
  test('the nightly command records an older install on the approval it finds in Git', command.status === 0 && written.release_id === 'v2001.01.01.1' &&
    written.deployed_at_utc === '2001-01-02T08:31:00Z' && written.installed_file_count === 2 && written.status === 'awaiting-automatic-install-of-v2001.01.02.1')
  test('the nightly command names in its log a receipt it did not count', /::warning::The install receipt of codex-current for v2001\.01\.01\.1 was not counted\./.test(command.stderr))

  const found = approvedRelease('v2001.01.01.1', { root: repo })
  test('the approval of a release that left the register is read from Git', found?.release_id === 'v2001.01.01.1' &&
    found.manifest_sha256 === 'D'.repeat(64) && found.approved_by === 'Krish Raja' && found.published_at === '2001-01-01T00:00:00Z')
  test('a commit that only claims to register a release approves nothing', approvedRelease('v2001.01.01.3', { root: repo }) === null)
  test('a release that was never registered has no approval', approvedRelease('v2001.01.01.7', { root: repo }) === null)
  // A branch can say anything and take it back before it is merged.
  git('checkout', '--quiet', '-b', 'side')
  commitAs(past(out).replaceAll('v2001.01.01.1', 'v2001.01.01.5'), 'release: register v2001.01.01.5')
  commitAs(`${past(waiting)}\n# side\n`, 'take it back')
  git('checkout', '--quiet', 'main'); git('merge', '--quiet', '--no-ff', '-m', 'merge side', 'side')
  test('an approval written and undone inside a merged branch approves nothing', approvedRelease('v2001.01.01.5', { root: repo }) === null)
  test('a folder outside Git has no approval', approvedRelease('v2001.01.01.1', { root: join(root, 'state') }) === null)
}

// The same algorithm over the checked-out files, independently: records are
// "path NUL UPPERCASE-HEX", ordinal-sorted, newline-joined, hashed once.
const walk = (dir, base = dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p, base) : [relative(base, p).split(sep).join('/')] })
const lines = walk(join(HARNESS, 'skills')).map((p) => `${p}${String.fromCharCode(0)}${createHash('sha256').update(readFileSync(join(HARNESS, 'skills', p))).digest('hex').toUpperCase()}`).sort()
const fromFiles = createHash('sha256').update(Buffer.from(lines.join('\n'), 'utf8')).digest('hex').toUpperCase()
const head = skillsAggregate('HEAD')
test('the aggregate from git objects at HEAD equals the one computed from the files on disk', head.aggregate === fromFiles && head.files === lines.length)
let haveRecorded = true
try { execFileSync('git', ['cat-file', '-e', `${manifest.source_commit}^{commit}`], { cwd: HARNESS, stdio: 'ignore' }) } catch { haveRecorded = false }
if (haveRecorded) {
  test('it reproduces the aggregate recorded for the latest release exactly', skillsAggregate(manifest.source_commit).aggregate === scalar(getBlock(live, 'latest_approved_release'), 'skills_tree_aggregate_sha256'))
} else {
  console.log('skip  the latest release commit is not in this shallow checkout; the recorded-aggregate check runs where it is')
}

console.log(`\n${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
console.log('REGISTER RELEASE OK')
