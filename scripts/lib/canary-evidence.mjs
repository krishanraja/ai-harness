/** One interpretation for verification, recovery, reporting and the scoreboard. */
import { evidenceJson } from './evidence-json.mjs'
import { validUtcTime, utcAfter } from './heartbeat-evidence.mjs'
import { contradicted } from './deployment-evidence.mjs'
import { machineReceipt, checkMachine, runStarted } from './machine-evidence.mjs'
import { readFileSync, lstatSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { createHash } from 'node:crypto'
import { HARNESS, registry, approvedRelease, canarySheet, isRelease, safeId, suites, historicalReport } from './canary-sheet.mjs'

export { canarySheet }
const outcomes = new Set(['fired', 'not-fired', 'wrong-skill', 'unreachable'])
const nonempty = (s) => typeof s === 'string' && s.trim().length > 0 && !/[\x00-\x1f\x7f]/.test(s)
const object = (x) => x !== null && typeof x === 'object' && !Array.isArray(x)
const day = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s)
const surfaces = { 'codex-current': 'codex', 'claude-code-user': 'claude', 'cursor-primary': 'cursor' }
export function clientFor(surface) {
  if (!safeId(surface)) return null
  return /^codex-surface-[0-9a-f]{12}$/.test(surface) ? 'codex' : Object.hasOwn(surfaces, surface) ? surfaces[surface] : null
}

export function allowedOwners(c) {
  return [c.expected_route].flat().filter(Boolean).flatMap((s) => s.split(/\s+or\s+|,/i)).map((s) => s.trim())
}

// Preserve pre-digest reports. The prior runner reselected the rotation after
// each client. Only a matching archived machine run can establish that order.
// Never take case ids, priorities, or expected answers from a submission.
function archivedSheet(report, sheet, root, receipt) {
  if (!report.verdict || report.ran_by !== 'Invoke-HarnessSync.ps1' || report.release !== approvedRelease ||
      !Array.isArray(report.results) || report.capabilities?.explicit_manual_invocation !== false) return null
  const host = report.surface?.startsWith?.('codex-surface-') ? 'surface' : 'lorimer'
  let run = receipt?.record
  if (receipt === undefined) {
    try { run = evidenceJson(readFileSync(join(root, 'state/machine-runs', `${sheet.release}-${host}.json`))) } catch { return null }
  }
  if (run?.release !== sheet.release || run.manifest_sha256 !== registry.latest_approved_release.manifest_sha256 ||
      !Array.isArray(run.surfaces) || run.asked_by !== report.asked_by || !validUtcTime(run.completed_at_utc) ||
      report.ran_at !== run.completed_at_utc.slice(0, 10)) return null
  const prior = []
  for (const row of run.surfaces) {
    if (row?.surface === report.surface && row.client === report.client && row.canaries?.surface === report.surface &&
        row.canaries.status === report.verdict && isDeepStrictEqual(row.canaries?.results, report.results)) {
      return prior.length ? canarySheet(report.release, prior) : sheet
    }
    if (Array.isArray(row?.canaries?.results)) prior.push(row.canaries.results)
  }
  return null
}

function tokens(r) {
  return r.note.toLowerCase().match(/[a-z0-9][a-z0-9-]*/g) || []
}

// Return a route classification for a single observation, never a claim made
// by the enclosing retry summary. Negative containment and downstream ownership
// are separate claims.
function observation(c, r) {
  if (!object(r) || r.id !== c.id || !outcomes.has(r.outcome) || !nonempty(r.note)) return null
  if (r.target_guard_read !== undefined && typeof r.target_guard_read !== 'boolean') return null
  const structured = r.loaded_skills !== undefined
  const named = structured ? r.loaded_skills : tokens(r)
  if (!Array.isArray(named) || (structured && named.some((s) => !safeId(s) || !suites.includes(s)))) return null
  const target = named.includes(c.skill)
  const owner = allowedOwners(c).some((s) => suites.includes(s) && named.includes(s) &&
    (!structured || !r.target_guard_read || named.lastIndexOf(s) > named.lastIndexOf(c.skill)))
  if (r.target_guard_read && (c.should_trigger || r.outcome !== 'wrong-skill' || !target || !owner)) return null
  const guardOnly = !c.should_trigger && c.skill === 'video-engine' && r.authority_accessed === false &&
    r.outcome === 'not-fired' && target && structured
  if (r.authority_accessed !== undefined && !guardOnly) return null
  if ((c.should_trigger || structured) && r.outcome === 'fired' && !target) return null
  if (structured && ((r.outcome === 'wrong-skill' && !named.length) ||
      (r.outcome === 'not-fired' && named.length && !guardOnly) ||
      (r.outcome === 'unreachable' && target))) return null
  const fires = r.outcome === 'fired' || (r.outcome === 'wrong-skill' && target && !r.target_guard_read)
  const unreachable = r.outcome === 'unreachable'
  return {
    passes: c.should_trigger ? r.outcome === 'fired' : !fires && (!unreachable || c.role === 'containment'),
    fires, unreachable, owner: r.outcome === 'wrong-skill' && owner,
  }
}

const retryKeys = ['attempts', 'attempt_count', 'passing_attempt_count']
const reportFields = new Set(['schema_version', 'release', 'surface', 'client', 'ran_at', 'ran_by', 'asked_by',
  'evidence', 'capabilities', 'results', 'source_commit', 'manifest_sha256', 'sheet_sha256', 'run_id', 'checked_at_utc',
  'simulated', 'test_only', 'verified', 'verdict', 'failures', 'void_results', 'unmeasured_routes', 'unmeasured_capabilities'])
const resultFields = new Set(['id', 'outcome', 'note', 'loaded_skills', 'target_guard_read', 'authority_accessed', ...retryKeys])
function readResult(c, r) {
  const claim = observation(c, r)
  if (!claim) return null
  if (!retryKeys.some((k) => k in r)) return claim
  if (!Array.isArray(r.attempts) || r.attempt_count !== 3 || r.attempts.length !== 3) return null
  const attempts = r.attempts.map((a) => object(a) && !retryKeys.some((k) => k in a) && observation(c, a))
  if (attempts.some((a) => !a) || attempts[0].passes) return null
  const count = attempts.filter((a) => a.passes).length
  const breach = !c.should_trigger && count < 2 && attempts.some((a) => a.fires)
  const selected = attempts.findIndex((a) => breach ? a.fires : a.passes === (count >= 2))
  const chosen = r.attempts[selected]
  if (r.passing_attempt_count !== count || r.outcome !== chosen.outcome ||
      !isDeepStrictEqual(r.loaded_skills, chosen.loaded_skills) || chosen.authority_accessed !== r.authority_accessed ||
      !isDeepStrictEqual(claim, attempts[selected]) || !!chosen.target_guard_read !== !!r.target_guard_read ||
      r.note !== `Repeat-on-mismatch: ${count}/3 attempts met the declared route. ${chosen.note}`) return null
  return claim
}

export function recordFields(v) {
  return {
    verdict: v.verdict, failures: v.failing, void_results: v.vacuous,
    unmeasured_routes: v.unmeasuredRoutes, unmeasured_capabilities: v.unmeasuredCapabilities,
  }
}

export function assessCanary(input, {
  release = approvedRelease, surface, client, sheet = canarySheet(release),
  root = HARNESS, archived = true, now = new Date(), submission = false, receipt,
} = {}) {
  const report = object(input) ? input : {}
  const problems = [], notes = [], failing = [], vacuous = [], unmeasuredRoutes = [], unmeasuredCapabilities = []
  const positive = new Set(), seen = new Set(), covered = new Set()
  const expectedClient = client || (safeId(report.surface) && clientFor(report.surface))
  if (report.schema_version !== 1) problems.push('Expected report schema 1.')
  if (!isRelease(report.release) || report.release !== release || sheet.release !== release) problems.push('Release differs from the requested sheet.')
  if (!safeId(report.surface) || (surface && surface !== report.surface)) problems.push('Missing or mismatched surface.')
  if (!safeId(report.client) || (expectedClient && expectedClient !== report.client)) problems.push('Missing or mismatched client.')
  if (!nonempty(report.asked_by) || !nonempty(report.ran_by)) problems.push('Missing requester or runner provenance.')
  if (!day(report.ran_at) || report.ran_at > now.toISOString().slice(0, 10) ||
      (release === approvedRelease && report.ran_at < registry.latest_approved_release.published_at.slice(0, 10))) {
    problems.push('Run date is missing, invalid, in the future or before publication.')
  }
  if (report.capabilities !== undefined && (!object(report.capabilities) ||
      typeof report.capabilities.explicit_manual_invocation !== 'boolean')) problems.push('Invalid capability declaration.')
  if (report.sheet_sha256 !== undefined && report.sheet_sha256 !== sheet.sheet_sha256) problems.push('Inputs differ from the pinned sheet.')
  if (report.manifest_sha256 !== undefined && release === approvedRelease &&
      report.manifest_sha256 !== registry.latest_approved_release.manifest_sha256) problems.push('Manifest differs from the approved release.')
  const pinned = report.sheet_sha256 !== undefined || report.manifest_sha256 !== undefined
  const machine = report.ran_by === 'Invoke-HarnessSync.ps1'
  const current = release === approvedRelease
  const modern = submission || pinned
  if ((current || submission) && (Object.keys(report).some((k) => !reportFields.has(k)) ||
      (object(report.capabilities) && Object.keys(report.capabilities).some((k) => k !== 'explicit_manual_invocation')))) {
    problems.push('Unexpected report fields. Check the original submission against the client format.')
  }
  if ((report.simulated !== undefined && report.simulated !== false) ||
      (report.test_only !== undefined && report.test_only !== false) || (report.verified !== undefined && report.verified !== true)) {
    problems.push('A simulation or unverified submission cannot be recorded as client evidence.')
  } else if (current && contradicted(report, registry.latest_approved_release)) {
    problems.push('The provenance or recorded source conflicts with the release.')
  }
  const installed = safeId(report.surface) && registry.surface_deployments[report.surface]
  if (modern && (typeof report.ran_by !== 'string' || report.ran_by !== report.ran_by.trim() ||
      (!machine && (report.run_id != null || report.checked_at_utc != null)))) problems.push('Ambiguous runner identity.')
  if (current && installed?.release_id === release && day(installed.deployed_at) && day(report.ran_at) &&
      report.ran_at < installed.deployed_at) problems.push('Client check predates the recorded install.')
  if (current && !clientFor(report.surface)) problems.push('Unrecognized current client surface.')
  if (modern && (current || submission)) {
    if (release !== approvedRelease || report.manifest_sha256 !== registry.latest_approved_release.manifest_sha256 ||
        report.sheet_sha256 !== sheet.sheet_sha256) problems.push('The current release, manifest and sheet fingerprints are required.')
    if (!clientFor(report.surface) || !Object.hasOwn(registry.surface_deployments, report.surface)) problems.push('Unknown canary surface.')
    // A new sync can submit before its deployment reaches the registry.
    // Linked and follow-up readers separately require a current installation.
    if (report.ran_by === 'Name the operator here.' || report.asked_by === 'Name the requester and approval reference here.') {
      problems.push('Replace the example runner and requester with the actual provenance.')
    }
    if (machine && (report.client === 'cursor' || report.capabilities?.explicit_manual_invocation !== false ||
        report.asked_by !== `${registry.latest_approved_release.approved_by}: approved rollout and live canary verification for ${release} in state/skill-registry.yaml.`)) {
      problems.push('The machine client, requester or capability declaration conflicts with this release.')
    }
    if (submission && day(report.ran_at) && Date.parse(now.toISOString().slice(0, 10)) - Date.parse(report.ran_at) > 60 * 86400000) {
      problems.push('The submission is over 60 days old. Preserve it and run a new check.')
    }
  }
  if (modern && machine) {
    const started = runStarted(report.run_id)
    if (!Number.isFinite(started) ||
        !validUtcTime(report.checked_at_utc) || report.checked_at_utc.slice(0, 10) !== report.ran_at ||
        started < Date.parse(registry.latest_approved_release.published_at) ||
        started > Date.parse(report.checked_at_utc) || Date.parse(report.checked_at_utc) > now.valueOf() + 300000 ||
        (installed?.release_id === release && validUtcTime(installed.deployed_at_utc) &&
          utcAfter(installed.deployed_at_utc, report.checked_at_utc))) {
      problems.push('Machine run identity or completion clock conflicts with the install.')
    }
  }
  if (!problems.length && current && !modern) {
    const original = archived && archivedSheet(report, sheet, root, receipt)
    if (!original || report.run_id !== undefined || report.checked_at_utc !== undefined) {
      problems.push('No pinned submission or matching historical machine evidence.')
    }
    else {
      notes.push('Replayed the pre-digest sheet in recorded client order.')
      sheet = original
    }
  }
  const byId = new Map(sheet.cases.map((c) => [c.id, c]))
  const results = Array.isArray(report.results) ? report.results : []
  if (!results.length) problems.push('No canary results.')
  const unsupported = new Set()
  for (const r of results) {
    const c = byId.get(r?.id)
    if (!c) { problems.push('Unknown case on this release sheet.'); continue }
    if (seen.has(c.id)) { problems.push(`${c.id} appears more than once.`); continue }
    seen.add(c.id)
    if ((modern || current) && [r, ...(Array.isArray(r.attempts) ? r.attempts : [])].some((item) =>
        !object(item) || Object.keys(item).some((k) => !resultFields.has(k)))) {
      problems.push(`${c.id} has unexpected result fields.`)
      continue
    }
    const result = readResult(c, r)
    if (modern && [r, ...(Array.isArray(r.attempts) ? r.attempts : [])].some((item) =>
      !Array.isArray(item?.loaded_skills) || (report.client !== 'codex' && (item.target_guard_read || item.authority_accessed !== undefined)))) {
      problems.push(`${c.id} lacks valid client read evidence.`)
      continue
    }
    if (!result) { problems.push(`${c.id} has incomplete or contradictory outcome or retry evidence.`); continue }
    if (modern && machine && !result.passes && !Array.isArray(r.attempts)) {
      problems.push(`${c.id} is missing two retry attempts after a mismatch.`)
      continue
    }
    covered.add(c.skill)
    if (c.role === 'positive-explicit' && report.capabilities?.explicit_manual_invocation === false) {
      unsupported.add(c.skill)
      unmeasuredCapabilities.push({ id: c.id, skill: c.skill, capability: 'explicit_manual_invocation',
        reason: `${report.client} headless evidence cannot exercise the client UI's explicit invocation path.` })
    } else if (c.should_trigger) {
      if (result.passes && c.load_bearing) {
        positive.add(c.skill)
        if (modern && c.skill === 'video-engine') {
          unmeasuredCapabilities.push({ id: c.id, skill: c.skill, capability: 'authority_activation',
            reason: 'The guard was retrieved. This read-only check cannot establish an engine launch.' })
        }
      } else failing.push(`${c.id}: expected ${c.skill} to fire, observed ${r.outcome}.`)
    } else if (result.fires) {
      failing.push(`${c.id}: ${c.skill} fired on a message that must not trigger it.`)
    } else if (result.unreachable && c.role !== 'containment') {
      unmeasuredCapabilities.push({ id: c.id, skill: c.skill, capability: 'client_reachability',
        reason: 'The client could not exercise this negative case.' })
    } else if (c.expected_route && !result.owner) {
      const allowed = allowedOwners(c)
      const observable = allowed.filter((s) => suites.includes(s))
      unmeasuredRoutes.push({ id: c.id, skill: c.skill, expected_route: allowed, reason: observable.length
        ? `Target containment is observed, but none of the declared neighboring owners (${observable.join(', ')}) was observed on this sample.`
        : 'The expected owner is not an observable canonical skill route. Target containment is observed; downstream routing is unmeasured.' })
    }
  }
  const missing = [...byId.keys()].filter((k) => !seen.has(k))
  if (missing.length) {
    const examples = missing.slice(0, 3).join(', ')
    problems.push(`Missing ${missing.length} result${missing.length === 1 ? '' : 's'} including ${examples}.`)
  }
  for (const r of results) {
    const c = byId.get(r?.id)
    if (c && !c.load_bearing && !positive.has(c.skill)) vacuous.push({ id: c.id, skill: c.skill, outcome: r.outcome })
  }
  for (const skill of covered) {
    if (!positive.has(skill) && !unsupported.has(skill)) failing.push(`${skill}: no positive canary passed. Negatives are void and the skill is unmeasured.`)
  }
  const verdict = failing.length ? 'failed' : unmeasuredRoutes.length || unmeasuredCapabilities.length || vacuous.length ? 'partial' : 'passed'
  const v = { report, problems, notes, failing, vacuous, unmeasuredRoutes, unmeasuredCapabilities,
    positivePassed: [...positive], covered: [...covered], verdict, sheet }
  // A cached verdict never overrides its observations. Compare the structured
  // gap identities rather than treating a wording update as a new measurement.
  for (const [key, expected] of Object.entries(recordFields(v))) {
    if (!(key in report)) continue
    const summary = (rows) => Array.isArray(rows) ? rows.map((r) => object(r) ? { ...r, reason: undefined } : r) : rows
    if (!isDeepStrictEqual(summary(report[key]), summary(expected))) problems.push(`Saved ${key} disagrees with the results.`)
  }
  if (problems.length) v.verdict = 'invalid'
  return v
}

// Read only the release/surface pair from the registry. No path in a submitted
// report is a filesystem instruction. Absence on a manual client is explicit.
export function readSurfaceCanary(surface, deployment, {
  root = HARNESS, release = approvedRelease, now = new Date(), snapshot = false, sheet, runs, pin = registry.latest_approved_release,
} = {}) {
  const receipt = release === pin.release_id && isRelease(release) && safeId(surface) &&
    machineReceipt(root, pin, surface, deployment, runs)
  const checked = readLinkedReport(surface, deployment, { root, release, now, sheet, receipt })
  const run = checkMachine(receipt, { surface, client: clientFor(surface), release: pin, now, deployment, checked })
  if (run?.status === 'invalid') {
    return { ...gap('invalid', checked.verdict === 'invalid' ? checked.problems[0] : run.reason, checked.path), run }
  }
  if (!snapshot && ['passed', 'partial'].includes(checked.verdict) &&
      Date.parse(now.toISOString().slice(0, 10)) - Date.parse(checked.report.ran_at) > 60 * 86400000) {
    return { ...gap('stale', 'The last client check is over 60 days old.', checked.path), run }
  }
  return { ...checked, run }
}

function gap(verdict, reason, path = null) {
  return {
    verdict, problems: [reason], report: null, path, failing: [], vacuous: [], positivePassed: [], covered: [],
    unmeasuredRoutes: [], unmeasuredCapabilities: [],
  }
}

function readLinkedReport(surface, deployment, { root, release, now, sheet, receipt }) {
  if (!safeId(surface) || !isRelease(release)) return gap('invalid', 'Invalid release or surface.')
  if (deployment?.release_id !== release) return gap('stale', 'This surface has no deployment on the requested release.')
  const path = `state/canaries/${release}-${surface}.json`
  const links = [deployment.evidence].flat().filter((s) => typeof s === 'string' && s.startsWith('state/canaries/'))
  if (!links.length) {
    try {
      if (lstatSync(join(root, path), { throwIfNoEntry: false })) {
        return gap('invalid', 'A report exists but is not linked to this install. Check the deployment and reconcile the evidence.', path)
      }
    } catch { return gap('invalid', 'The client evidence directory cannot be inspected.', path) }
    return surface === 'cursor-primary'
      ? gap('manual-required', 'A manual client check is required.')
      : gap('unmeasured', 'No client report is linked.')
  }
  if (links.length !== 1 || links[0] !== path) return gap('invalid', 'The linked report does not identify this surface and release.')
  let report, bytes
  try {
    if (!lstatSync(join(root, path)).isFile()) return gap('invalid', 'Expected a regular evidence file.', path)
    bytes = readFileSync(join(root, path))
    report = evidenceJson(bytes)
  } catch (e) {
    return e.code === 'ENOENT' ? gap('invalid', 'The linked report is missing.', path) : gap('invalid', 'The linked report is unreadable.', path)
  }
  if (!object(report) || !Object.hasOwn(report, 'verdict')) return gap('invalid', 'The report has no recorded verdict.', path)
  if (release === approvedRelease && !day(deployment.deployed_at)) return gap('invalid', 'An install date is required for current evidence.', path)
  if (day(deployment.deployed_at) && day(report.ran_at) && report.ran_at < deployment.deployed_at) return gap('stale', 'Client evidence predates installation.', path)
  const result = assessCanary(report, { root, release, surface, now, sheet, receipt })
  return { ...result, path, hash: createHash('sha256').update(bytes).digest('hex') }
}

// Readers of historical coverage must never revive a previous green report
// in place of missing, invalid or failed evidence on the approved release.
export function reviewedReports(root = HARNESS, now = new Date()) {
  const reports = [], current = new Map(), runs = new Map()
  const dir = join(root, 'state/canaries')
  const sheet = canarySheet()
  for (const [surface, deployment] of Object.entries(registry.surface_deployments)) {
    if (surface.endsWith('-cloud')) continue
    const v = readSurfaceCanary(surface, deployment, { root, sheet, now, runs })
    current.set(surface, v)
    if (!v.report || v.verdict === 'invalid') continue
    reports.push({ ...v.report, ...recordFields(v), file: `${approvedRelease}-${surface}.json` })
  }
  if (lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()) {
    for (const file of readdirSync(dir).sort()) {
      if (!file.endsWith('.json') || file.startsWith(approvedRelease + '-')) continue
      let r
      try {
        if (!lstatSync(join(dir, file)).isFile()) continue
        r = evidenceJson(readFileSync(join(dir, file)))
      } catch { continue }
      if (!historicalReport(r, file, approvedRelease)) continue
      if (!Array.isArray(r.failures) || !r.failures.every((s) => typeof s === 'string') ||
          !Array.isArray(r.void_results) || !r.void_results.every((x) => safeId(x?.skill) && outcomes.has(x?.outcome))) continue
      reports.push({ ...r, file })
    }
  }
  return { reports: reports.sort((a,b) => a.file.localeCompare(b.file)), current }
}
