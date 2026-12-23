/** Recompute skill bytes at the approved commit without reading working files. */
import { evidenceJson } from './evidence-json.mjs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstatSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validUtcTime, utcAfter } from './heartbeat-evidence.mjs'

const ROOT = resolve(fileURLToPath(import.meta.url), '../../..')
export const ALGORITHM = 'sha256-path-nul-file-sha256-ordinal-v1'
export const HOST_CLOCK = {
  'claude-code-user': 'harness-sync-lorimer', 'codex-current': 'harness-sync-lorimer',
  'cursor-primary': 'harness-sync-lorimer', 'codex-surface-07a67cda9f99': 'harness-sync-surface',
}
export const REPORTED = 'current-reported-by-machine-heartbeat-install-record-not-committed'
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex').toUpperCase()
const aggregate = (lines) => sha(lines.sort().join('\n'))
const hash = (s) => typeof s === 'string' && /^[A-F0-9]{64}$/.test(s)
const name = (s) => typeof s === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(s)
const commitId = (s) => typeof s === 'string' && /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(s)

// Two Git invocations regardless of skill count. Parse byte lengths, never
// split binary blobs on newlines. Disable lazy fetching in partial checkouts.
export function committedFiles(commit, paths, { root = ROOT, run = execFileSync, select = () => true } = {}) {
  if (commit !== 'HEAD' && !commitId(commit)) throw new Error('Expected the full release source commit.')
  const git = (args, input) => run('git', ['--no-replace-objects', ...args], {
    cwd: root, input, timeout: 10000, maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'],
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0', GIT_CEILING_DIRECTORIES: resolve(root, '..') },
  })
  const entries = git(['ls-tree', '-rz', commit, '--', ...paths]).toString('utf8').split('\0').filter(Boolean).flatMap((row) => {
    const match = /^100(?:644|755) blob ([a-f0-9]+)\t([^\r\n]+)$/.exec(row)
    if (!match) throw new Error('Expected regular files in the release source.')
    return select(match[2]) ? [{ id: match[1], path: match[2] }] : []
  })
  if (!entries.length) throw new Error('No matching source files at this commit.')
  const blobs = git(['cat-file', '--batch'], entries.map((e) => e.id).join('\n') + '\n')
  const files = new Map()
  let offset = 0
  for (const { id, path } of entries) {
    const end = blobs.indexOf(10, offset)
    const [oid, type, size] = blobs.toString('ascii', offset, end).split(' ')
    offset = end + 1
    const stop = offset + Number(size)
    if (end < 0 || oid !== id || type !== 'blob' || !/^\d+$/.test(size) || blobs[stop] !== 10) {
      throw new Error('Incomplete source readback.')
    }
    files.set(path, blobs.subarray(offset, stop))
    offset = stop + 1
  }
  if (offset !== blobs.length || files.size !== entries.length) throw new Error('Incomplete source tree.')
  return files
}

export function skillsAggregate(commit, options) {
  const files = committedFiles(commit, ['skills/'], options)
  const all = [], groups = new Map(), manifests = new Map()
  for (const [path, bytes] of files) {
    const match = /^skills\/([^/]+)\/(.+)$/.exec(path)
    if (!match || !name(match[1])) throw new Error('Expected managed files under each skill.')
    const [, skill, file] = match
    const digest = sha(bytes)
    const line = `${file}\0${digest}`
    all.push(`${skill}/${line}`)
    if (!groups.has(skill)) groups.set(skill, [])
    groups.get(skill).push(line)
    if (file === 'SKILL.md') manifests.set(skill, digest)
  }
  if (manifests.size !== groups.size) throw new Error('Incomplete release tree.')
  return {
    files: files.size, aggregate: aggregate(all), manifests: Object.fromEntries(manifests),
    bySkill: Object.fromEntries([...groups].map(([skill, lines]) => [skill, aggregate(lines)])),
  }
}

export function readReceipt(file) {
  try {
    if (!lstatSync(file).isFile()) throw new Error()
    return { status: 'present', record: evidenceJson(readFileSync(file)) }
  } catch (e) { return { status: e.code === 'ENOENT' ? 'missing' : 'invalid' } }
}

// Compare recorded locations as data. Do not open a path supplied by a
// receipt or copy it to diagnostics. The sync hosts use Windows paths.
export function locationKey(path) {
  if (typeof path !== 'string' || /[\x00-\x1f]/.test(path)) return null
  const value = path.replaceAll('\\', '/').replace(/\/$/, '')
  if (!value || /(^|\/)\.{1,2}(\/|$)|\/\/|[ .](?:\/|$)/.test(value)) return null
  return /^[a-z]:\//i.test(value) ? value.toLowerCase() : value
}

function matchesInstallRoot(d, surface) {
  const target = locationKey(d.target), backup = locationKey(d.backup_directory)
  const client = surface === 'claude-code-user' ? 'claude' : surface === 'cursor-primary' ? 'cursor' : 'codex'
  if (!Object.hasOwn(HOST_CLOCK, surface) || !target || !backup || !/^(?:[a-z]:)?\//i.test(target) ||
      !target.endsWith('/.' + client + '/skills')) return false
  const prefix = target + '.harness-backups/' + surface + '/' + d.release_id + '-'
  const token = backup.slice(prefix.length)
  if (!backup.startsWith(prefix) || !/^\d{8}T\d{6}Z-[a-f0-9]{8}$/i.test(token)) return false
  const stamp = token.slice(0, 16).toUpperCase().replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/, '$1-$2-$3T$4:$5:$6Z')
  return validUtcTime(stamp) && Date.parse(stamp) <= Date.parse(d.deployed_at_utc)
}

export function contradicted(record, release) {
  if (!record || typeof record !== 'object') return true
  const allowed = { simulated: false, test_only: false, verified: true, source_commit: release.source_commit,
    manifest_sha256: release.manifest_sha256 }
  return Object.keys(record).some((k) => Object.hasOwn(allowed, k.toLowerCase()) &&
    (!Object.hasOwn(allowed, k) || record[k] !== allowed[k]))
}

// A receipt can corroborate the installed bytes. This cannot establish a live
// filesystem state, a client invocation, or a human ruling.
export function assessDeployment(d, { release, surface, tree, summary, now = new Date() }) {
  const invalid = (reason) => ({ status: 'invalid', reason })
  if (!release || !commitId(release.source_commit) || !hash(release.manifest_sha256) || !hash(release.skills_tree_aggregate_sha256) ||
      release.artifact_hash_algorithm !== ALGORITHM || !validUtcTime(release.published_at)) {
    return invalid('Approval is missing a source, tree, manifest or publication time.')
  }
  if (!d || contradicted(d, release) || d.schema_version !== 1 || d.surface_id !== surface || d.release_id !== release.release_id ||
      d.source_commit !== release.source_commit || d.result !== 'installed-and-hash-verified' ||
      d.artifact_hash_algorithm !== ALGORITHM || (d.manifest_sha256 !== undefined && d.manifest_sha256 !== release.manifest_sha256)) {
    return invalid('Install identity or outcome disagrees with the release.')
  }
  if (!matchesInstallRoot(d, surface)) return invalid('Install target or backup disagrees with the client.')
  if (!validUtcTime(d.deployed_at_utc) || utcAfter(release.published_at, d.deployed_at_utc) ||
      Date.parse(d.deployed_at_utc) > now.valueOf() + 300000) return invalid('Install clock is outside the release window.')
  if (!Array.isArray(d.skills) || !d.skills.length || !d.skills.every((s) => name(s?.name) && hash(s.installed_sha256) && hash(s.package_sha256)) ||
      new Set(d.skills.map((s) => s.name)).size !== d.skills.length) return invalid('Missing, malformed or duplicate skill receipts.')
  if (summary && (summary.release_id !== release.release_id || summary.source_commit !== d.source_commit ||
      summary.deployed_at_utc !== d.deployed_at_utc || summary.deployed_at !== d.deployed_at_utc.slice(0, 10) ||
      summary.installed_skill_count !== d.skills.length || summary.per_skill_hashes_exact !== d.skills.length ||
      summary.installed_ordinal_aggregate_sha256 !== release.skills_tree_aggregate_sha256 ||
      (tree && summary.installed_file_count !== tree.files))) return invalid('Registry counts, time or hashes disagree with the install.')
  if (!tree) return { status: 'unverified', reason: 'Source bytes unavailable for comparison.', skills: d.skills.length }
  if (tree.aggregate !== release.skills_tree_aggregate_sha256 || !tree.bySkill || !Number.isSafeInteger(tree.files) ||
      tree.files < d.skills.length || Object.keys(tree.bySkill).length !== d.skills.length ||
      !d.skills.every((s) => tree.bySkill[s.name] === s.installed_sha256)) return invalid('Skill bytes or inventory disagree with the approved Git tree.')
  return { status: 'verified', skills: d.skills.length, files: tree.files, deployed: d.deployed_at_utc, manifestBound: !!d.manifest_sha256 }
}
