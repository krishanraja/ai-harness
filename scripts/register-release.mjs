#!/usr/bin/env node
/**
 * Register a published harness release, and later its installs, without a
 * person in the loop.
 *
 * Krish ruled on 2026-10-15 that merging a change to main approves the release
 * built from it, and that releases are cut and installed automatically. Until
 * then every release was registered by hand ("release: register vX"), and the
 * PC's installer refuses any release whose registry entry lacks approved_by, so
 * an automatic release that nobody registered would have blocked every PC run.
 *
 * Two modes, both deterministic text edits of state/skill-registry.yaml that
 * leave everything else in the file byte-for-byte alone:
 *
 *   register   rotate the three release blocks (latest approved, previous
 *              published, superseded), record the new release with its
 *              manifest hash, a skills-tree aggregate recomputed from the git
 *              objects at its source commit, and the skills that changed, and
 *              mark every surface not on it as awaiting, which is what
 *              scripts/validate-release-coherence.mjs requires.
 *   reconcile  after a PC install's evidence is merged, move each awaiting
 *              surface whose state/deployments record shows a verified install
 *              onto the release. An install of a release that is no longer the
 *              latest is recorded too, on the approval Git kept, and its
 *              surface goes on waiting for the latest one.
 *
 *   node scripts/register-release.mjs --manifest <release-vX.json> --published-at <iso>
 *        [--previous-manifest <json>] [--registry <path>] [--today <yyyy-mm-dd>] [--dry-run]
 *   node scripts/register-release.mjs --reconcile-deployments [--registry <path>] [--dry-run]
 *
 * Run scripts/render-current-state.mjs afterwards so CURRENT.md agrees.
 */

import { createHash } from 'node:crypto'
import { ALGORITHM, HOST_CLOCK, REPORTED, skillsAggregate, assessDeployment, readReceipt } from './lib/deployment-evidence.mjs'
import { assessHeartbeat, utcAfter, validUtcTime } from './lib/heartbeat-evidence.mjs'
import { compareReleases, isVersion, version } from './lib/release-order.mjs'
import { readEvidenceFile, replaceEvidenceFile } from './lib/evidence-file.mjs'
import { evidenceJson } from './lib/evidence-json.mjs'
import { parseYaml } from './lib/yaml.mjs'
export { skillsAggregate }
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const CLOUD_UPLOAD = new Set(['claude-cloud', 'claude-secondary-cloud', 'perplexity-cloud'])
const FOLLOWS_MAIN = new Set(['codex-cloud'])
const VERIFIED = 'current-installed-hash-verified-automatic-install'
const hash = (s) => typeof s === 'string' && /^[A-F0-9]{64}$/.test(s)
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex').toUpperCase()

// One delayed build must never displace the newer release or rotate away
// the rollback target. A rollback is a separate, explicit operation.
function assertNewer(id, publishedAt, latest, today) {
  const next = version(id)
  const prior = version(scalar(latest, 'release_id'))
  const first = next.findIndex((v, i) => v !== prior[i])
  const priorTime = scalar(latest, 'published_at')
  if (first < 0 || next[first] < prior[first] || !validUtcTime(publishedAt) || !validUtcTime(priorTime) ||
      Date.parse(publishedAt) <= Date.parse(priorTime) || !validUtcTime(`${today}T00:00:00Z`) || publishedAt.slice(0, 10) > today) {
    throw new Error('Expected a later version and publication time. Keep the current release and rollback targets.')
  }
}

/** Skills whose source bytes differ from the previous release, plus new ones. */
export function changedSkills(manifest, previous) {
  const before = new Map((previous?.skills || []).map((s) => [s.name, s.source_skill_sha256]))
  return (manifest.skills || []).filter((s) => before.get(s.name) !== s.source_skill_sha256).map((s) => s.name).sort()
}

/** [start, end) line indexes of a top-level block `key:`, or null. */
function blockRange(lines, key) {
  const start = lines.findIndex((l) => l === `${key}:` || l.startsWith(`${key}: `) || l.startsWith(`${key}:\t`))
  if (start === -1) return null
  let end = start + 1
  while (end < lines.length && (lines[end] === '' || /^\s/.test(lines[end]) || lines[end].startsWith('#'))) end++
  // Trailing blank lines belong to the gap, not the block.
  while (end > start + 1 && lines[end - 1] === '') end--
  return [start, end]
}

export function getBlock(text, key) {
  const lines = text.split('\n')
  const r = blockRange(lines, key)
  return r ? lines.slice(r[0], r[1]).join('\n') : null
}

export function replaceBlock(text, key, block) {
  const lines = text.split('\n')
  const r = blockRange(lines, key)
  if (!r) throw new Error(`state/skill-registry.yaml has no top-level ${key} block`)
  return [...lines.slice(0, r[0]), ...block.split('\n'), ...lines.slice(r[1])].join('\n')
}

/** A scalar field directly under a block (two-space indent). */
export function scalar(block, field) {
  const m = new RegExp(`^  ${field}:[ \\t]*(.*)$`, 'm').exec(block || '')
  return m ? m[1].trim() : null
}

const APPROVAL = ['release_id', 'source_commit', 'published_at', 'manifest_sha256', 'skills_tree_aggregate_sha256', 'artifact_hash_algorithm', 'approved_by']

/** The latest approval written in one version of the register. */
export function approvedBlock(text) {
  const latest = getBlock(text, 'latest_approved_release')
  return Object.fromEntries(APPROVAL.map((k) => [k, scalar(latest, k)]))
}

/**
 * The approval of a release the register has since moved past. The register
 * keeps three, so the approval is read from the commit that registered the
 * release. The commit's title only finds it: what counts is the block that
 * commit holds, on main's own line of commits, so that nothing a branch wrote
 * and took back can approve a release. Null when Git has no such approval.
 */
export function approvedRelease(id, { root = HARNESS } = {}) {
  version(id)
  const path = 'state/skill-registry.yaml'
  const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: root, encoding: 'utf8', timeout: 10000, maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'],
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0', GIT_CEILING_DIRECTORIES: resolve(root, '..') },
  })
  try {
    for (const line of git('log', '--first-parent', '--format=%H %s', '--', path).split('\n')) {
      if (line.slice(line.indexOf(' ') + 1) !== `release: register ${id}`) continue
      const approval = approvedBlock(git('show', `${line.slice(0, line.indexOf(' '))}:${path}`))
      if (approval.release_id === id) return approval
    }
  } catch { /* No history here, or not a repository. */ }
  return null
}

const folded = (text) => {
  const words = text.split(/\s+/)
  const out = []
  let line = ''
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 84) { out.push(`    ${line.trim()}`); line = w } else line += ` ${w}`
  }
  if (line.trim()) out.push(`    ${line.trim()}`)
  return out.join('\n')
}

/** The new registry text with `manifest` recorded as the latest approved release. */
export function registerRelease(text, { manifest, manifestSha, publishedAt, aggregate, changed, today }) {
  const id = manifest.release_id
  if (manifest.validation !== 'passed' || manifest.working_tree !== 'clean') throw new Error('the manifest does not record a passed validation from a clean tree')
  // GitHub reports publication to the second. The PowerShell builder emits
  // seven fractional digits. Compare at the precision of the publication.
  const built = manifest.built_at_utc
  if (!validUtcTime(built) || !validUtcTime(publishedAt) ||
      built.slice(0, -1).slice(0, publishedAt.length - 1) > publishedAt.slice(0, -1)) {
    throw new Error('Expected a valid UTC build time at or before publication. Keep both rollback targets.')
  }
  if (!hash(manifestSha) || !hash(aggregate) || !/^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(manifest.source_commit) ||
      !Array.isArray(changed) || changed.some((s) => !/^[a-z0-9][a-z0-9-]*$/.test(s))) throw new Error('Invalid source, digest or changed skill.')
  parseYaml(text)
  const latest = getBlock(text, 'latest_approved_release')
  const previous = getBlock(text, 'previous_published_release')
  const oldId = scalar(latest, 'release_id')
  assertNewer(id, publishedAt, latest, today)
  const short = String(manifest.source_commit).slice(0, 12)
  const next = [
    'latest_approved_release:',
    `  release_id: ${id}`,
    `  tag: harness-${id}`,
    `  source_commit: ${manifest.source_commit}`,
    '  published: true',
    '  immutable: true',
    `  published_at: ${publishedAt}`,
    `  manifest_sha256: ${manifestSha}`,
    `  release_url: https://github.com/krishanraja/ai-harness/releases/tag/harness-${id}`,
    `  skills_tree_aggregate_sha256: ${aggregate}`,
    `  artifact_hash_algorithm: ${ALGORITHM}`,
    ...(changed.length ? ['  changed_skills:', ...changed.map((s) => `    - ${s}`)] : ['  changed_skills: []']),
    `  approved_at: ${today}`,
    '  approved_by: Krish Raja',
    '  approval_basis: >-',
    folded(`Standing ruling (Krish, 2026-10-15): merging a change to main approves the release built from it. Cut automatically from main at ${short} after validate-and-repeat-build passed; this record was written by scripts/register-release.mjs.`),
    '  supersedes_reason: >-',
    folded(`${oldId} remains the immutable immediate rollback target.`),
    '  hash_provenance: >-',
    folded(`manifest_sha256 is the SHA-256 of release-${id}.json downloaded from the release. skills_tree_aggregate_sha256 was recomputed from the committed git objects at source_commit by scripts/register-release.mjs with the ${ALGORITHM} record format.`),
  ].join('\n')
  const rollback = [
    'previous_published_release:',
    ...['release_id', 'tag', 'source_commit'].map((f) => `  ${f}: ${scalar(latest, f)}`),
    '  immutable: true',
    ...['published_at', 'manifest_sha256', 'skills_tree_aggregate_sha256'].map((f) => `  ${f}: ${scalar(latest, f)}`),
    '  status: immediate-immutable-rollback-baseline',
  ].join('\n')
  const superseded = [
    'superseded_approved_release:',
    ...['release_id', 'tag', 'source_commit'].map((f) => `  ${f}: ${scalar(previous, f)}`),
    '  immutable: true',
    ...['published_at', 'manifest_sha256', 'skills_tree_aggregate_sha256'].map((f) => `  ${f}: ${scalar(previous, f)}`),
    '  note: >-',
    folded(`Retained as the second immutable rollback target after ${oldId}.`),
  ].join('\n')
  let out = replaceBlock(text, 'superseded_approved_release', superseded)
  out = replaceBlock(out, 'previous_published_release', rollback)
  out = replaceBlock(out, 'latest_approved_release', next)
  return markAwaiting(out, id)
}

/** Every surface not on `id` gets a status that says what it is waiting for. */
export function markAwaiting(text, id) {
  return editSurfaces(text, (surface, fields) => {
    if (fields.release_id === id) return null
    if (CLOUD_UPLOAD.has(surface)) return { status: `stale-manual-cloud-upload-required-for-${id}` }
    if (FOLLOWS_MAIN.has(surface)) return { status: `awaiting-environment-refresh-for-${id}` }
    return { status: `awaiting-automatic-install-of-${id}` }
  })
}

/**
 * Rewrite fields of entries under surface_deployments. `fn(surface, fields)`
 * returns the scalar fields to set (or null), and may set `evidence` to an
 * array. Unlisted fields and comments are kept.
 */
function editSurfaces(text, fn) {
  const lines = text.split('\n')
  const r = blockRange(lines, 'surface_deployments')
  if (!r) throw new Error('state/skill-registry.yaml has no surface_deployments block')
  const body = lines.slice(r[0] + 1, r[1])
  const entries = []
  for (let i = 0; i < body.length; i++) if (/^  [A-Za-z0-9][\w.-]*:\s*$/.test(body[i])) entries.push(i)
  const rebuilt = []
  let cursor = 0
  for (let n = 0; n < entries.length; n++) {
    const start = entries[n]
    const end = n + 1 < entries.length ? entries[n + 1] : body.length
    rebuilt.push(...body.slice(cursor, start))
    const name = body[start].trim().replace(/:$/, '')
    let entry = body.slice(start, end)
    const fields = {}
    for (const l of entry) { const m = /^    ([a-z_]+):[ \t]*(.*)$/.exec(l); if (m) fields[m[1]] = m[2].trim() }
    const set = fn(name, fields)
    if (set) {
      for (const [k, v] of Object.entries(set)) {
        const at = entry.findIndex((l) => new RegExp(`^    ${k}:`).test(l))
        const replacement = Array.isArray(v) ? [`    ${k}:`, ...v.map((x) => `      - ${x}`)] : [`    ${k}: ${v}`]
        if (at === -1) { entry = [...entry, ...replacement]; continue }
        let stop = at + 1
        while (stop < entry.length && /^      /.test(entry[stop])) stop++
        entry = [...entry.slice(0, at), ...replacement, ...entry.slice(stop)]
      }
    }
    rebuilt.push(...entry)
    cursor = end
  }
  rebuilt.push(...body.slice(cursor))
  return [...lines.slice(0, r[0] + 1), ...rebuilt, ...lines.slice(r[1])].join('\n')
}

/**
 * A machine clock can report the release but cannot carry forward counts,
 * hashes or links belonging to an earlier installation. A later exact receipt
 * supersedes the weaker report, including when the release id is unchanged.
 */
export function reconcileDeployments(text, { root = HARNESS, now = new Date(), aggregateFor = skillsAggregate, approvalFor = approvedRelease } = {}) {
  const inventory = parseYaml(text).surface_deployments
  const release = approvedBlock(text)
  const { release_id: id, source_commit: commit } = release
  if (!/^v\d{4}\.\d{2}\.\d{2}\.\d+$/.test(id) || !validUtcTime(release.published_at)) throw new Error('Invalid release identity.')
  const heartbeats = readReceipt(join(root, 'state/heartbeats.json')).record || {}
  const updated = [], refused = [], passedOver = []
  let tree
  const installed = (surface, { of, d, result, aggregate, status, previous }) => {
    updated.push(surface)
    const canary = `state/canaries/${of.release_id}-${surface}.json`
    return {
      previous_release: previous, release_id: of.release_id, source_commit: of.source_commit, rollback_directory: null,
      installed_skill_count: result.skills, per_skill_hashes_exact: result.skills,
      installed_file_count: result.files, installed_ordinal_aggregate_sha256: aggregate,
      deployed_at: d.deployed_at_utc.slice(0, 10), deployed_at_utc: d.deployed_at_utc,
      evidence: [...(existsSync(join(root, canary)) ? [canary] : []), `state/deployments/${of.release_id}-${surface}.json`],
      status,
    }
  }
  // This job runs once a night, and a newer release is often registered between
  // an install and that night's run. The newest receipt that proves itself is
  // still a real install, so it is recorded. One that cannot be proved is named
  // and passed over: it says nothing about the latest release and must not stop
  // other clients. An install made before the recorded one is no news, whatever
  // its number, because a client can be put back on an older release.
  const olderInstall = (surface, fields) => {
    const recorded = isVersion(fields.release_id) ? fields.release_id : null
    const completes = (candidate) => candidate === recorded && !validUtcTime(fields.deployed_at_utc)
    const candidates = receiptReleases(root, surface)
      .filter((r) => compareReleases(r, id) < 0 && (!recorded || completes(r) || compareReleases(r, recorded) > 0))
      .sort(compareReleases).reverse()
    for (const candidate of candidates) {
      const pass = (reason) => passedOver.push({ surface, release: candidate, reason })
      const receipt = readReceipt(join(root, `state/deployments/${candidate}-${surface}.json`))
      if (receipt.status !== 'present') { pass('Unreadable install receipt.'); continue }
      const of = approvalFor(candidate, { root })
      if (of?.release_id !== candidate || !of.approved_by || of.approved_by === 'null') { pass('No approval of this release was found in Git.'); continue }
      let source
      try { source = aggregateFor(of.source_commit, { root }) } catch { /* The commit is not in this checkout. */ }
      const result = assessDeployment(receipt.record, { release: of, surface, tree: source, now })
      if (result.status !== 'verified') { pass(result.reason); continue }
      if (validUtcTime(fields.deployed_at_utc) && !utcAfter(receipt.record.deployed_at_utc, fields.deployed_at_utc)) continue
      return installed(surface, {
        of, d: receipt.record, result, aggregate: source.aggregate, status: fields.status,
        previous: completes(candidate) ? fields.previous_release : fields.release_id,
      })
    }
    return null
  }
  const out = editSurfaces(text, (surface, fields) => {
    const weak = fields.status === REPORTED && fields.release_id === id
    if (!Object.hasOwn(HOST_CLOCK, surface)) return null
    const canary = `state/canaries/${id}-${surface}.json`
    const deployment = `state/deployments/${id}-${surface}.json`
    const present = existsSync(join(root, canary))
    const linked = inventory[surface].evidence
    const late = fields.status === VERIFIED && fields.release_id === id && present
    if (late) {
      if (Array.isArray(linked) && linked.includes(canary)) return null
      if (!Array.isArray(linked) || !linked.includes(deployment) || linked.some((p) => typeof p !== 'string' || p.startsWith('state/canaries/'))) {
        refused.push({ surface, reason: 'The later client report conflicts with existing evidence links.' })
        return null
      }
    } else if (!weak && fields.status !== `awaiting-automatic-install-of-${id}`) return null
    const receipt = readReceipt(join(root, deployment))
    if (receipt.status === 'missing') {
      if (late) { refused.push({ surface, reason: 'Missing install receipt for the later client report.' }); return null }
      if (weak) return null
      const beat = heartbeats[HOST_CLOCK[surface]]
      if (beat?.release !== id || assessHeartbeat(beat, { now, maxAgeSeconds: 48 * 3600 }).status !== 'ok' ||
          Date.parse(beat.last_run) < Date.parse(release.published_at)) return olderInstall(surface, fields)
      updated.push(surface)
      return {
        previous_release: fields.release_id, release_id: id, source_commit: commit, rollback_directory: null,
        deployed_at: null, deployed_at_utc: null, installed_skill_count: null, installed_file_count: null,
        installed_ordinal_aggregate_sha256: null, per_skill_hashes_exact: null,
        evidence: ['state/heartbeats.json'], status: REPORTED,
      }
    }
    const d = receipt.record
    if (d && tree === undefined) tree = aggregateFor(commit, { root })
    const result = assessDeployment(d, { release, surface, tree, now, summary: late ? inventory[surface] : undefined })
    if (result.status !== 'verified') {
      refused.push({ surface, reason: receipt.status === 'invalid' ? 'Unreadable install receipt.' : result.reason })
      return null
    }
    // Link the report even if it failed. The canary reader independently
    // verifies its contents. A reference is never a behavioural verdict.
    if (late) { updated.push(surface); return { evidence: [canary, ...linked] } }
    return installed(surface, {
      of: release, d, result, aggregate: tree.aggregate, status: VERIFIED,
      previous: weak ? fields.previous_release : fields.release_id,
    })
  })
  return { text: out, updated, refused, passedOver }
}

/** Every release one client has an install receipt for, in no set order. */
function receiptReleases(root, surface) {
  let files
  try { files = readdirSync(join(root, 'state/deployments')) } catch { return [] }
  return files.map((f) => /^(v\d{4}\.\d{2}\.\d{2}\.\d+)-(.+)\.json$/.exec(f)).filter((m) => m?.[2] === surface && isVersion(m[1])).map((m) => m[1])
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const args = process.argv.slice(2)
  const flag = (f) => { const i = args.indexOf(f); return i === -1 ? null : args[i + 1] }
  const registryPath = resolve(flag('--registry') || join(HARNESS, 'state/skill-registry.yaml'))
  const dryRun = args.includes('--dry-run')
  try {
    const allowed = args.includes('--reconcile-deployments') ? ['--reconcile-deployments'] : ['--manifest', '--previous-manifest', '--today', '--published-at']
    const seen = new Set()
    for (let i = 0; i < args.length; i++) {
      const key = args[i]
      if (seen.has(key) || ![...allowed, '--registry', '--dry-run'].includes(key) ||
          (!['--reconcile-deployments', '--dry-run'].includes(key) && (!args[++i] || args[i].startsWith('--')))) {
        throw new Error('Supply each supported option once with its value.')
      }
      seen.add(key)
    }
    const original = readEvidenceFile(registryPath)
    if (!original) throw new Error('Existing registry missing.')
    const text = new TextDecoder('utf-8', { fatal: true }).decode(original)
    if (args.includes('--reconcile-deployments')) {
      const r = reconcileDeployments(text)
      for (const item of r.passedOver) console.error(`::warning::The install receipt of ${item.surface} for ${item.release} was not counted. ${item.reason}`)
      for (const item of r.refused) console.error(`Refused ${item.surface}. ${item.reason} Preserve the receipt and compare it with the approved source.`)
      if (r.refused.length) process.exitCode = 1
      if (!dryRun && r.updated.length && !r.refused.length) replaceEvidenceFile(registryPath, original, r.text)
      if (r.refused.length) { console.error('Registry unchanged. Compare the conflicting receipts before retrying.'); process.exit(1) }
      console.log(r.updated.length ? `Recorded the newest proved install of: ${r.updated.join(', ')}.` : 'No awaiting surface has a verified install that is not recorded yet.')
    } else {
      const manifestPath = flag('--manifest')
      const publishedAt = flag('--published-at')
      if (!manifestPath || !publishedAt) throw new Error('--manifest and --published-at are required')
      const raw = readFileSync(manifestPath)
      const manifest = evidenceJson(raw)
      const prior = flag('--previous-manifest') ? readFileSync(flag('--previous-manifest')) : null
      const previous = prior ? evidenceJson(prior) : null
      const latest = getBlock(text, 'latest_approved_release')
      if (prior && (previous?.release_id !== scalar(latest, 'release_id') || sha(prior) !== scalar(latest, 'manifest_sha256'))) {
        throw new Error('Previous manifest differs from the registered release. Preserve both and check their origin.')
      }
      const { aggregate, bySkill, manifests } = skillsAggregate(manifest.source_commit)
      if (!validUtcTime(publishedAt) || Date.parse(publishedAt) > Date.now() + 300_000 ||
          manifest.schema_version !== 4 || manifest.artifact_hash_algorithm !== ALGORITHM ||
          !Array.isArray(manifest.skills) || Object.keys(bySkill).length !== manifest.skills.length ||
          new Set(manifest.skills.map((s) => s?.name)).size !== manifest.skills.length ||
          !manifest.skills.every((s) => s && Object.hasOwn(bySkill, s.name) && s.source_skill_sha256 === bySkill[s.name] &&
            s.source_commit === manifest.source_commit && s.release_id === manifest.release_id && s.artifact_hash_algorithm === ALGORITHM &&
            s.artifact === `${s.name}-${manifest.release_id}.skill` && s.perplexity_artifact === `${s.name}-${manifest.release_id}-perplexity.zip` &&
            s.source_manifest_sha256 === manifests[s.name] && hash(s.artifact_sha256) && hash(s.perplexity_artifact_sha256))) {
        throw new Error('The manifest, publication time or skill inventory disagrees with the release source.')
      }
      const out = registerRelease(text, {
        manifest,
        manifestSha: sha(raw),
        publishedAt,
        aggregate,
        changed: previous ? changedSkills(manifest, previous) : (manifest.skills || []).map((s) => s.name).sort(),
        today: flag('--today') || new Date().toISOString().slice(0, 10),
      })
      if (!dryRun) replaceEvidenceFile(registryPath, original, out)
      console.log(`${dryRun ? 'Would register' : 'Registered'} ${manifest.release_id} (aggregate ${aggregate.slice(0, 12)}).`)
    }
  } catch (error) {
    console.error(`::error::${error.message}`)
    process.exit(1)
  }
}
