/** Join the two original receipts before any reader can count client checks.
 * A separately submitted report cannot replace what a machine observed. */
import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { ALGORITHM, HOST_CLOCK, REPORTED, readReceipt, assessDeployment, contradicted, locationKey } from './deployment-evidence.mjs'
import { validUtcTime, utcAfter } from './heartbeat-evidence.mjs'

const invalid = (reason) => ({ status: 'invalid', reason })
const modes = ['sync', 'verification-only', 'canary-only', 'resume-verification']
const observed = ['passed', 'partial', 'failed', 'invalid']

export function runStarted(id) {
  if (typeof id !== 'string' || !/^\d{8}T\d{6}Z$/.test(id)) return NaN
  const iso = id.replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/, '$1-$2-$3T$4:$5:$6Z')
  return validUtcTime(iso) ? Date.parse(iso) : NaN
}

export function machineReceipt(root, release, surface, deployment, cache = new Map()) {
  if (!Object.hasOwn(HOST_CLOCK, surface) || deployment?.status === REPORTED ||
      deployment?.release_id !== release.release_id) return null
  const host = HOST_CLOCK[surface].slice('harness-sync-'.length)
  const path = `state/machine-runs/${release.release_id}-${host}.json`
  if (!cache.has(path)) cache.set(path, readReceipt(join(root, path)))
  const installPath = `state/deployments/${release.release_id}-${surface}.json`
  const installs = new Map()
  for (const [client, clock] of Object.entries(HOST_CLOCK)) {
    if (clock !== HOST_CLOCK[surface]) continue
    const key = `state/deployments/${release.release_id}-${client}.json`
    if (!cache.has(key)) cache.set(key, readReceipt(join(root, key)))
    installs.set(client, cache.get(key))
  }
  return { ...cache.get(path), host, path, installs, installPath }
}

// One automatic run uses one user profile, one checkout and the same
// package set on every local surface. Reports may use relative links.
function coherent(run, installs, diagnostic) {
  const roots = new Set(), profiles = new Set(), packages = new Map()
  for (const row of run.surfaces) {
    const record = installs.get(row.surface)?.record
    const file = locationKey(row.deployment_record)
    const target = locationKey(record?.target)
    const suffix = `state/deployments/${run.release}-${row.surface}.json`
    if (!target || !Array.isArray(record.skills)) return false
    if (diagnostic) {
      if (row.deployment_record !== undefined || row.install !== 'already-current' ||
          locationKey(row.rollback_directory) !== locationKey(record.backup_directory)) return false
    } else {
      if (!file || (file !== suffix && !file.endsWith('/' + suffix))) return false
      if (file !== suffix) roots.add(file.slice(0, -suffix.length))
    }
    profiles.add(target.split('/').slice(0, -2).join('/'))
    for (const skill of record.skills) {
      if (!skill || (packages.has(skill.name) && packages.get(skill.name) !== skill.package_sha256)) return false
      packages.set(skill.name, skill.package_sha256)
    }
  }
  return roots.size <= 1 && profiles.size === 1
}

function checkRun(run, { surface, client, release, now, host, deployment, checked, installs, installPath, diagnostic }) {
  const start = Date.parse(run?.started_at_utc), end = Date.parse(run?.completed_at_utc)
  const id = runStarted(run?.run_id), published = Date.parse(release.published_at)
  const resume = run?.mode === 'resume-verification'
  const prior = runStarted(run?.resumed_from)
  if (run?.schema_version !== 1 || contradicted(run, release) || run.release !== release.release_id || run.manifest_sha256 !== release.manifest_sha256 ||
      typeof run.host !== 'string' || run.host.toLowerCase() !== host || !Array.isArray(run.surfaces) ||
      !modes.includes(run.mode) || typeof run.canaries_requested !== 'boolean' ||
      (run.mode !== 'sync' && run.canaries_requested !== (run.mode !== 'verification-only')) ||
      !validUtcTime(run.started_at_utc) || !validUtcTime(run.completed_at_utc) || !validUtcTime(release.published_at) ||
      !Number.isFinite(id) || id < published || id > start || start - id > 300000 ||
      (resume ? !Number.isFinite(prior) || prior < published || prior >= id : run.resumed_from !== undefined) ||
      utcAfter(run.started_at_utc, run.completed_at_utc) || end > now.valueOf() + 300000 || !validUtcTime(deployment.deployed_at_utc) ||
      utcAfter(deployment.deployed_at_utc, run.completed_at_utc) ||
      run.surfaces.some((s) => !s || HOST_CLOCK[s.surface] !== `harness-sync-${host}`) ||
      new Set(run.surfaces.map((s) => s.surface)).size !== run.surfaces.length) {
    return invalid('Run identity or time conflicts with the install.')
  }
  const assets = run.assets
  if (diagnostic && ((run.mode !== 'canary-only' && run.pull_request_enabled !== false) ||
      run.surfaces.length !== installs.size || utcAfter(run.completed_at_utc, now.toISOString()))) {
    return invalid('Use the complete private run from the affected host.')
  }
  if (assets?.mismatches !== 0 || !Number.isSafeInteger(assets.asset_count) || assets.asset_count < 3 ||
      assets.checksum_count !== assets.asset_count - 1 || !coherent(run, installs, diagnostic)) {
    return invalid('Run assets, installation locations or package hashes disagree.')
  }
  const install = installs.get(surface)
  const entry = run.surfaces.find((s) => s.surface === surface)
  const parity = entry?.parity
  const linked = [deployment.evidence].flat().filter((s) => typeof s === 'string' && s.startsWith('state/deployments/'))
  const record = locationKey(entry?.deployment_record)
  if (!entry || (!diagnostic && (!record || (record !== installPath && !record.endsWith('/' + installPath)))) ||
      !isDeepStrictEqual(linked, [installPath]) || install.status !== 'present' ||
      assessDeployment(install.record, { release, surface, summary: deployment, now }).status === 'invalid' ||
      locationKey(entry.rollback_directory) !== locationKey(install.record.backup_directory)) {
    return invalid('Machine and deployment records point to different installations.')
  }
  if (contradicted(entry, release) || contradicted(parity, release) ||
      entry.client !== client || !['already-current', 'applied'].includes(entry.install) ||
      parity?.surface !== surface || parity.hash_algorithm !== ALGORITHM || parity.aggregate_matches_release !== true ||
      parity.aggregate !== release.skills_tree_aggregate_sha256 || parity.release_aggregate !== parity.aggregate ||
      parity.file_count !== deployment.installed_file_count || parity.skill_count !== deployment.installed_skill_count ||
      parity.per_skill_match_count !== parity.skill_count || !Array.isArray(parity.per_skill_mismatches) || parity.per_skill_mismatches.length) {
    return invalid('Run parity conflicts with the deployment receipt.')
  }
  const evidence = entry.canaries, report = checked.report
  if (evidence && contradicted(evidence, release)) return invalid('Conflicting client evidence in the machine run.')
  const reused = resume && client === 'claude'
  const machine = report?.ran_by === 'Invoke-HarnessSync.ps1'
  if (machine) {
    const completed = report.checked_at_utc
    const link = locationKey(evidence?.report)
    const paired = diagnostic
      ? (link === checked.path || link?.endsWith('/' + checked.path)) && evidence?.submission_sha256?.toLowerCase?.() === diagnostic.sha256
      : link === record.slice(0, -installPath.length) + checked.path
    if (!run.canaries_requested || evidence?.surface !== surface || evidence.client !== client ||
        !paired ||
        run.asked_by !== report.asked_by || evidence.status !== checked.verdict ||
        !isDeepStrictEqual(evidence.results, report.results) ||
        (!report.run_id && (evidence.report_sha256 !== undefined || evidence.sheet_sha256 !== undefined || evidence.submission_sha256 !== undefined)) ||
        (report.run_id && (report.run_id !== (reused ? run.resumed_from : run.run_id) ||
          typeof evidence.submission_sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(evidence.submission_sha256) ||
          evidence.report_sha256 !== checked.hash || evidence.sheet_sha256 !== report.sheet_sha256 ||
          !validUtcTime(completed) || (reused ? Date.parse(completed) < prior : utcAfter(run.started_at_utc, completed)) ||
          utcAfter(completed, reused ? run.started_at_utc : run.completed_at_utc)))) {
      return invalid('Run and client results disagree.')
    }
  } else if (run.canaries_requested ? client !== 'cursor' || evidence?.status !== 'manual-required' ||
      evidence.client !== client || evidence.surface !== surface || evidence.results !== undefined ||
      evidence.report_sha256 !== undefined || evidence.sheet_sha256 !== undefined : evidence !== undefined) {
    return invalid('Machine observations require their original client report. Keep follow-ups separate.')
  }
  const states = run.surfaces.map((s) => s.canaries?.status)
  const gaps = run.surfaces.filter((s) => !['passed', 'failed', 'invalid'].includes(s.canaries?.status)).map((s) => s.surface)
  const expected = states.some((s) => ['failed', 'invalid'].includes(s)) ||
    run.surfaces.some((s) => typeof s.install === 'string' && s.install.startsWith('halted-'))
    ? 'blocked' : gaps.length ? 'partial' : 'completed'
  if (run.status !== expected || !isDeepStrictEqual(run.unmeasured_surfaces, gaps) ||
      states.some((s) => s !== undefined && s !== 'manual-required' && !observed.includes(s))) {
    return invalid('The machine summary disagrees with its client results.')
  }
  return { status: 'matched', completed: run.completed_at_utc }
}

export function checkMachine(receipt, fields) {
  if (!receipt) return null
  if (receipt.status !== 'present') {
    const linked = [fields.deployment.evidence].flat().includes(receipt.path)
    const automatic = fields.deployment.status === 'current-installed-hash-verified-automatic-install'
    return receipt.status === 'invalid' || linked || fields.checked.report?.ran_by === 'Invoke-HarnessSync.ps1' ||
      (automatic && fields.client !== 'cursor' && fields.checked.report)
      ? invalid('Missing or unreadable machine run.') : { status: 'unmeasured' }
  }
  return { ...checkRun(receipt.record, { ...fields, host: receipt.host,
    installs: receipt.installs, installPath: receipt.installPath }), path: receipt.path }
}
