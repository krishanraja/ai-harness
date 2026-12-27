/** Join receipts only within one release, surface, installation and run. */
import { join, resolve, relative } from 'node:path'
import { lstatSync, realpathSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { HARNESS, registry, safeId, safeCaseId, isRelease, canarySheet, suites, triggerRecords } from './canary-sheet.mjs'
import { allowedOwners, assessCanary, readSurfaceCanary, recordFields } from './canary-evidence.mjs'
import { HOST_CLOCK, REPORTED, readReceipt, assessDeployment, skillsAggregate } from './deployment-evidence.mjs'
import { assessHeartbeat, validUtcTime, utcAfter } from './heartbeat-evidence.mjs'
import { runStarted, machineReceipt, checkMachine } from './machine-evidence.mjs'
import { compareReleases, isVersion } from './release-order.mjs'
import { readEvidenceFile } from './evidence-file.mjs'
import { evidenceJson } from './evidence-json.mjs'
import { createHash } from 'node:crypto'

const invalid = (reason) => ({ status: 'invalid', reason })
const callers = ['codex-current', 'claude-code-user', 'cursor-primary']
const time = (s) => validUtcTime(s) ? s : null
const known = (s) => safeId(s) && suites.includes(s)

// Some eval banks reuse an id. A unique selected case has an unambiguous
// owner. Never choose arbitrarily from multiple unselected candidates.
export function focusCase(sheet, caseId) {
  const active = sheet.cases.find((c) => c.id === caseId)
  const candidates = triggerRecords.filter((c) => c.id === caseId)
  const c = active || (candidates.length === 1 ? candidates[0] : null)
  if (!c || !safeCaseId(caseId)) throw Object.assign(new Error('Unknown or ambiguous case id.'), { code: 'UNKNOWN_CASE' })
  const expected = allowedOwners(c)
  const declared = candidates.find((item) => item.skill === c.skill)
  return {
    id: caseId, skill: c.skill, shouldTrigger: c.should_trigger, selected: !!active,
    kind: declared?.category || c.role, expectedOwners: expected, observableOwners: expected.filter(known),
    neighbor: safeId(declared?.neighbor) ? declared.neighbor : null,
    prompt: String(c.prompt).replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]+/g, ' '),
  }
}
const basename = (id) => id === 'codex-current' ? 'Codex' : id === 'claude-code-user' ? 'Claude Code'
  : id === 'cursor-primary' ? 'Cursor' : 'Codex secondary'

function installation(root, release, surface, summary, tree, now) {
  if (summary.release_id !== release.release_id) {
    // The day of an install counts only beside the hash that proved it.
    const proved = validUtcTime(summary.deployed_at_utc) && /^[A-F0-9]{64}$/.test(summary.installed_ordinal_aggregate_sha256)
    const comparable = isVersion(summary.release_id) && isVersion(release.release_id)
    return { status: 'stale', deployed: proved ? summary.deployed_at_utc.slice(0, 10) : null,
      behind: comparable && compareReleases(summary.release_id, release.release_id) < 0 }
  }
  if (summary.status === REPORTED) return { status: 'reported' }
  const path = `state/deployments/${release.release_id}-${surface}.json`
  const links = [summary.evidence].flat().filter((f) => typeof f === 'string' && f.startsWith('state/deployments/'))
  if (links.length !== 1 || links[0] !== path) return invalid('The deployment receipt is missing or mislinked.')
  const receipt = readReceipt(join(root, path))
  if (receipt.status !== 'present') return invalid('The linked deployment receipt is missing or unreadable.')
  return { ...assessDeployment(receipt.record, { surface, summary, release, tree, now }), path }
}

function attempts(result) {
  return (result.attempts || [result]).map((a) => ({
    outcome: a.outcome,
    loaded: a.loaded_skills || [...new Set((a.note.toLowerCase().match(/[a-z0-9][a-z0-9-]*/g) || []).filter(known))],
    guard: !!a.target_guard_read,
  }))
}

function caseDetail(checked, result) {
  const c = checked.sheet.cases.find((x) => x.id === result.id)
  const failed = checked.failing.some((f) => f.startsWith(c.id + ':'))
  return {
    id: c.id, skill: c.skill, shouldTrigger: c.should_trigger, failed, attempts: attempts(result),
    outcome: failed ? 'failed' : checked.vacuous.some((v) => v.id === c.id) ||
      checked.unmeasuredCapabilities.some((v) => v.id === c.id) ? 'unmeasured' :
      checked.unmeasuredRoutes.some((v) => v.id === c.id) ? 'partial' : 'matched',
    matches: result.passing_attempt_count ?? (failed || result.outcome === 'unreachable' ? 0 : 1),
  }
}

const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')

// The directory form reads exactly three private files for one failed
// client. The run's reported paths never choose a file or directory.
function compareRun(dir, checked, now, sha256, { root = HARNESS, inventory = registry } = {}) {
  const { report } = checked
  const { surface, client } = report
  const release = inventory.latest_approved_release
  const deployment = inventory.surface_deployments[surface]
  const path = `canary-records/${release.release_id}-${surface}.json`
  const archive = join(dir, 'canary-records')
  if (!lstatSync(archive).isDirectory() || relative(realpathSync(archive), archive)) throw new Error()
  const output = readEvidenceFile(join(dir, path))
  const run = evidenceJson(readEvidenceFile(join(dir, 'run.json')))
  if (!isDeepStrictEqual(evidenceJson(output), { ...report, ...recordFields(checked) })) throw new Error()
  const original = machineReceipt(root, release, surface, deployment)
  if (original?.status !== 'present') throw new Error()
  const paired = checkMachine({ ...original, record: run }, {
    surface, client, release, deployment, now, diagnostic: { sha256 }, checked: { ...checked, path, hash: digest(output) },
  })
  if (paired.status !== 'matched') throw new Error()
  return { status: 'paired', completed: paired.completed, report_sha256: digest(output) }
}

// A scratch submission can describe a later attempt. It cannot authenticate
// a live client or replace a release receipt. Always retain the saved result.
export function compareFollowUp(saved, file, now = new Date(), sources) {
  let report, bytes, dir
  try {
    if (lstatSync(file).isDirectory()) {
      dir = resolve(file)
      const failures = saved.clients.filter((c) => c.details.some((d) => d.id === saved.focus?.id && d.failed))
      if (relative(realpathSync(dir), dir) || failures.length !== 1 || !Object.hasOwn(HOST_CLOCK, failures[0].surface)) {
        return invalid('Choose one failed client and a private run directory without links.')
      }
      file = join(dir, `canary-submission-${failures[0].surface}.json`)
    }
    bytes = readEvidenceFile(file)
    if (!bytes) throw new Error()
    report = evidenceJson(bytes)
  } catch { return invalid('Preserve the submission. Check for a missing, linked or malformed file.') }
  const focus = saved.focus
  if (report && ['verdict', 'failures', 'void_results', 'unmeasured_routes', 'unmeasured_capabilities']
      .some((field) => Object.hasOwn(report, field))) {
    return invalid('Use the original machine submission. Keep the recorded report alongside it.')
  }
  const row = saved.clients.find((c) => c.surface === report?.surface)
  if (saved.status !== 'failed' || !focus?.selected || row?.route !== 'failed' ||
      !row.details.some((d) => d.id === focus.id && d.failed) || row.run?.status !== 'matched' ||
      row.install.status !== 'verified' || report.ran_by !== 'Invoke-HarnessSync.ps1') {
    return invalid('Choose a failed case and a machine submission from the same client and verified installation.')
  }
  const checked = assessCanary(report, { release: saved.release, surface: row.surface, now, submission: true, archived: false })
  if (checked.verdict === 'invalid') return invalid(checked.problems[0])
  if (!checked.sheet.source_commit || runStarted(report.run_id) <= Date.parse(row.run.completed) ||
      utcAfter(report.checked_at_utc, now.toISOString())) {
    return invalid('Use full release history and a new run started after the saved run completed. Check both clocks.')
  }
  const details = checked.sheet.cases.filter((c) => c.skill === focus.skill)
    .map((c) => caseDetail(checked, report.results.find((r) => r.id === c.id)))
  const sha256 = digest(bytes)
  let receipt = { status: 'submission-only' }
  if (dir) {
    try { receipt = compareRun(dir, checked, now, sha256, sources) }
    catch { return invalid('Keep all three files. Check the submission, recorded report and run.json against the same installation.') }
  }
  return {
    status: 'comparison-only', surface: row.surface, name: row.name, run: report.run_id, checked: report.checked_at_utc,
    sha256, receipt, sheet: report.sheet_sha256, source: checked.sheet.source_commit,
    verdict: checked.verdict, failures: checked.failing.length, cases: report.results.length, details,
  }
}

// Return only identifiers, structured findings and bounded status fields.
// Raw command output, free-form notes and local paths stay in the source files.
export function releaseEvidence({ root = HARNESS, inventory = registry, now = new Date(), snapshot = false, caseId } = {}) {
  const release = inventory.latest_approved_release
  if (!isRelease(release?.release_id) || !inventory.surface_deployments || !release.immutable || !release.published) {
    throw new Error('Check the approved release identity and surface inventory.')
  }
  const id = release.release_id, clients = [], runs = new Map(), issues = []
  const sheet = canarySheet(id)
  const focus = caseId && focusCase(sheet, caseId)
  let tree
  if (!snapshot) {
    try { tree = skillsAggregate(release.source_commit, { root }) } catch { /* Shallow or exported checkout. */ }
  }
  const all = Object.entries(inventory.surface_deployments)
  const local = all.filter(([s]) => !s.endsWith('-cloud'))
  for (const surface of Object.keys(HOST_CLOCK)) {
    if (!local.some(([s]) => s === surface)) issues.push(`Missing surface ${surface}.`)
  }
  const rank = (id) => callers.includes(id) ? callers.indexOf(id) : callers.length
  for (const [surface, summary] of local.sort(([a], [b]) => rank(a) - rank(b))) {
    if (!Object.hasOwn(HOST_CLOCK, surface) || !summary) { issues.push('Unrecognized or incomplete local surface.'); continue }
    const install = installation(root, release, surface, summary, tree, now)
    const checked = readSurfaceCanary(surface, summary, { root, release: id, now, sheet, snapshot, runs, pin: release })
    const row = {
      surface, name: basename(surface), release: isRelease(summary.release_id) ? summary.release_id : null,
      install, route: checked.verdict, date: checked.verdict !== 'invalid' ? checked.report?.ran_at || null : null,
      report: checked.path, cases: checked.verdict !== 'invalid' ? checked.report?.results?.length || 0 : 0,
      failures: checked.verdict !== 'invalid' ? checked.failing : [],
      gaps: 0, void: 0, details: [], unmeasured: [],
    }
    if (checked.verdict === 'invalid') issues.push(`${surface} has invalid client evidence. ${checked.problems[0]}`)
    if (install.status === 'invalid') issues.push(`${surface} has invalid install evidence. ${install.reason}`)
    if (checked.run) {
      row.run = checked.run
      if (row.run.status === 'invalid' && checked.verdict !== 'invalid') issues.push(`${surface} • ${row.run.reason}`)
    }
    if (checked.verdict !== 'invalid' && checked.report) {
      row.unmeasured = [...checked.unmeasuredRoutes, ...checked.unmeasuredCapabilities]
      row.gaps = row.unmeasured.length
      row.void = checked.vacuous.length
      for (const result of checked.report.results) {
        const detail = caseDetail(checked, result)
        if (result.id === caseId || detail.failed) row.details.push(detail)
      }
    }
    clients.push(row)
  }
  const clocks = [], cloud = all.filter(([s]) => safeId(s) && s.endsWith('-cloud')).map(([s]) => s)
  if (!snapshot) {
    const receipt = readReceipt(join(root, 'state/heartbeats.json'))
    if (receipt.status === 'invalid') issues.push('The machine clock file is unreadable.')
    for (const clock of new Set(Object.values(HOST_CLOCK))) {
      const beat = receipt.record?.[clock]
      const result = assessHeartbeat(beat, { now, maxAgeSeconds: 48 * 3600 })
      const status = result.status === 'ok' && beat.release !== id ? 'other-release' : result.status
      clocks.push({ clock, status, lastRun: time(beat?.last_run), release: isRelease(beat?.release) ? beat.release : null })
      if (['invalid', 'future'].includes(status)) issues.push(`${clock} has an invalid status or timestamp.`)
    }
  }
  const failed = clients.find((c) => c.route === 'failed')
  const incomplete = clients.some((c) => c.route !== 'passed' || (snapshot ? c.install.status !== 'unverified' : c.install.status !== 'verified')) ||
    clocks.some((c) => c.status !== 'ok')
  const status = issues.length ? 'invalid' : failed ? 'failed' : incomplete ? 'incomplete' : 'passed'
  const out = { schema_version: 1, release: id, status, clients, cloud, clocks, issues }
  if (focus) {
    out.focus = focus
    if (out.status === 'passed' && (!focus.selected || clients.some((r) => !r.details.some((d) => d.id === caseId && d.outcome === 'matched')))) {
      out.status = 'incomplete'
    }
  }
  return out
}
