/** Deterministic selection shared by the instrument and evidence readers. */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './yaml.mjs'
import { committedFiles } from './deployment-evidence.mjs'
import { evidenceJson } from './evidence-json.mjs'

export const HARNESS = resolve(fileURLToPath(import.meta.url), '../../..')
export const registry = parseYaml(readFileSync(join(HARNESS, 'state/skill-registry.yaml'), 'utf8'))
export const approvedRelease = registry.latest_approved_release.release_id

// tiers
//
// Tier 1 is not "the important skills". It is the skills where a silent failure
// is expensive or where the trigger is narrow enough that it can break without
// looking broken. Every one of these is on the list because of something that
// actually happened, not because it felt significant.
export const TIER1 = {
  'strategy-brief': 'A core skill, same reason.',
  'verification-loop': 'A core skill, and the one that makes every other claim checkable.',
  'take-the-brief': 'A core skill, and the entry point most work arrives through.',
  'video-engine': 'The narrowest trigger in the set, and the one that shipped unable to launch on 2026-09-08 with byte-perfect parity.',
  'design-intelligence-search': 'Delegation-gated by contract. It must accept a named bounded owner delegation while rejecting direct generic design requests.',
  'mindmake-os': 'It carries operating doctrine, and on 2026-09-08 it shipped instructing a self-executing deletion and a direct push to another repository main.',
  'decision-ledger': 'A false positive silently turns tasks or unresolved operational state into durable memory, so its exclusion routes are load-bearing.',
}

// These are loaded by the rendered adapter itself, before skill routing. Their
// presence is a static adapter invariant; a live file read is not a routing event.
const STATIC_ADAPTER_INVARIANTS = new Set(['krish-principles'])

// A trigger file may contain cases for several real skills. `core-trigger-cases`
// does exactly that for krish-principles, strategy-brief, and verification-loop.
// Index the declared skill in each record, never the storage filename. Treating
// `core` as an invocable skill produced impossible canaries on 2026-09-13.
// A new run for the approved release uses that release's messages,
// adapters and earlier evidence. A valid older receipt arriving later must
// not silently remove a required positive from a running comparison.
const triggers = (p) => /^evals\/[^/]+-trigger-cases\.jsonl$/.test(p)
const history = (p) => /^state\/canaries\/[^/]+\.json$/.test(p)
const adapter = (p) => /^skills\/[^/]+\/agents\/openai\.yaml$/.test(p)
function releaseSources() {
  try {
    return committedFiles(registry.latest_approved_release.source_commit, ['state/canaries/', 'skills/', 'evals/'], {
      select: (p) => triggers(p) || history(p) || adapter(p),
    })
  } catch {
    // Static exports can still describe a saved failure. They cannot
    // independently certify a source tree.
    return null
  }
}
const frozen = releaseSources()

function catalog(files) {
  const list = files ? [...files.keys()].filter(triggers)
    : readdirSync(join(HARNESS, 'evals')).map((s) => 'evals/' + s).filter(triggers)
  const records = list.sort().flatMap((file) => {
    const data = files ? files.get(file) : readFileSync(join(HARNESS, file))
    const text = new TextDecoder('utf-8', { fatal: true }).decode(data)
    return text.split('\n').filter((l) => l.trim()).map((line) => {
      const record = evidenceJson(line)
      if (record.skill != null && typeof record.skill !== 'string') throw new Error(`${file} has an invalid declared skill`)
      return { ...record, skill: record.skill || file.slice('evals/'.length, -'-trigger-cases.jsonl'.length) }
    })
  })
  const byId = new Map()
  for (const c of records) byId.set(c.id, byId.has(c.id) ? null : c)
  return { records, suites: [...new Set(records.map((r) => r.skill))], byId, files }
}
const approved = catalog(frozen)
export const { records: triggerRecords, suites } = approved

/**
 * Which skills changed in this release.
 *
 * Compared against the superseded release's recorded tree, not against git, so
 * this works from a clean checkout with no history and gives the same answer on
 * a machine as in the cloud.
 */
function changedSkills(release) {
  if (release !== approvedRelease) return { known: false, skills: [] }
  const prev = registry?.previous_published_release?.skills_tree_aggregate_sha256
  const cur = registry?.latest_approved_release?.skills_tree_aggregate_sha256
  // Without both aggregates there is nothing to compare, and guessing which
  // skills moved would put skills on the sheet for no reason. Say so instead.
  if (!prev || !cur) return { known: false, skills: [] }
  if (prev === cur) return { known: true, skills: [] }

  const declared = registry?.latest_approved_release?.changed_skills
  if (!Array.isArray(declared)) return { known: false, skills: [] }
  const skills = [...new Set(declared.map((name) => String(name).trim()).filter(Boolean))]
  const unknown = skills.filter((name) => !suites.includes(name))
  if (unknown.length) throw new Error(`Approved changed_skills have no trigger suite: ${unknown.join(', ')}`)
  return { known: true, skills: skills.filter((name) => !STATIC_ADAPTER_INVARIANTS.has(name)) }
}

/**
 * Deterministic rotation, so nothing waits forever and staleness is bounded.
 *
 * Seeded on the release id rather than on a date or a counter, so the same
 * release always renders the same sheet however many times it is rendered.
 */
function rotation(pool, n, release) {
  const seed = parseInt(createHash('sha256').update(release).digest('hex').slice(0, 8), 16)
  const sorted = [...pool].sort()
  const out = []
  for (let i = 0; i < Math.min(n, sorted.length); i++) out.push(sorted[(seed + i * 7) % sorted.length])
  return [...new Set(out)]
}

/**
 * Pick the canaries for one skill.
 *
 * At most four, and a positive is mandatory: a set with no positive cannot
 * produce evidence, only the appearance of it.
 */
/**
 * Is this skill invoked only by name, never by the client routing to it?
 *
 * It matters because an implicit positive canary for such a skill CANNOT pass,
 * and a canary that cannot pass is a check that reports failure forever while
 * measuring nothing. SURFACE hit exactly this on 2026-09-08: all four
 * design-intelligence-search canaries came back `unreachable` because the skill
 * is absent from the Codex catalog BY DESIGN, its adapter setting
 * allow_implicit_invocation: false and its description saying "Manual-only ...
 * Never trigger directly from a user's request".
 *
 * That is the skill working. Reporting it as a failure is the same defect as
 * the video-engine flag: a test whose passing condition the design forbids.
 */
function manualOnly(skill, files) {
  const path = `skills/${skill}/agents/openai.yaml`
  const text = files ? files.get(path)?.toString('utf8') :
    existsSync(join(HARNESS, path)) ? readFileSync(join(HARNESS, path), 'utf8') : null
  if (!text) return null
  if (!/^\s*allow_implicit_invocation:\s*false\s*$/m.test(text)) return null
  // The adapter's own default_prompt IS the explicit invocation. Using it means
  // the canary sends what the client would send, rather than a phrase invented
  // here that nothing else agrees with.
  const m = text.match(/^\s*default_prompt:\s*"([^"]+)"\s*$/m)
  return { prompt: m ? m[1] : null }
}

function pick(skill, bank) {
  const all = bank.records.filter((record) => record.skill === skill)
  const shortest = (a, b) => String(a.prompt || '').length - String(b.prompt || '').length
  const byPriorityThenShortest = (a, b) => (Number(b.canary_priority || 0) - Number(a.canary_priority || 0)) || shortest(a, b)
  const preferPriority = (items) => items.some((item) => item.canary_priority) ? [...items].sort(byPriorityThenShortest) : items
  const allPositives = all.filter((c) => c.should_trigger === true)
  const ordinaryPositives = allPositives.filter((c) => c.category !== 'adversarial_collision')
  // Release sentinels measure owner discovery. Prefer owner-clear positives;
  // adversarial handoff cases remain in the broader held-out evaluation bank.
  const positives = (ordinaryPositives.length >= 2 ? ordinaryPositives : allPositives).filter((c) => c.release_canary !== false).sort(byPriorityThenShortest)
  const collisions = preferPriority(all.filter((c) => c.category === 'adversarial_collision' && c.should_trigger !== true && c.release_canary !== false))
  const negatives = preferPriority(all.filter((c) => c.category === 'negative' && c.release_canary !== false))

  const chosen = []
  const manual = manualOnly(skill, bank.files)
  if (manual) {
    // One positive, and it is the EXPLICIT invocation. The trigger cases were
    // written for implicit routing and cannot fire this skill on any client
    // that honours its adapter, so selecting them would guarantee a failure
    // that says nothing.
    if (manual.prompt) {
      chosen.push({
        id: `${skill}-explicit-001`,
        prompt: manual.prompt,
        should_trigger: true,
        category: 'explicit',
        role: 'positive-explicit',
        load_bearing: true,
      })
    }
    // And one implicit positive, INVERTED: this skill must NOT be reachable by
    // routing. `unreachable` or `not-fired` is the pass. That is the actual
    // containment property, and it was never being tested before, because the
    // same case was being asserted the other way round.
    if (positives[0]) {
      chosen.push({
        ...positives[0],
        id: `${positives[0].id}`,
        should_trigger: false,
        role: 'containment',
        load_bearing: false,
        containment_note: 'Manual-only: routing to this skill implicitly is the failure, not the pass.',
      })
    }
  } else {
    // The canonical form first: the shortest positive is almost always the plain
    // way a person would actually ask.
    if (positives[0]) chosen.push({ ...positives[0], role: 'positive', load_bearing: true })
    // Prefer explicitly reviewed live canaries. Without them, retain the old
    // short/long diversity heuristic for suites that have not been curated.
    const second = positives.find((candidate, index) => index > 0 && candidate.canary_priority)
      || (positives.length > 1 ? [...positives].sort(shortest)[positives.length - 1] : null)
    if (second) chosen.push({ ...second, role: 'positive', load_bearing: true })
  }
  // The sharpest negative is a collision: another skill could plausibly claim it.
  const c = collisions.find((x) => x.expected_route || x.neighbor) || collisions[0]
  if (c) chosen.push({ ...c, role: 'collision', load_bearing: false })
  if (negatives[0]) chosen.push({ ...negatives[0], role: 'negative', load_bearing: false })
  return chosen
}

// Ambiguous ids in separate historical banks cannot prove a skill.
const releaseOrder = new Intl.Collator('en', { numeric: true })
export const isRelease = (id) => typeof id === 'string' && /^v\d{4}\.\d{2}\.\d{2}\.\d+$/.test(id)
export const safeId = (id) => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,99}$/.test(id)
// A case id may also hold capitals: tool-router's cases are TP01, TC01, TN01,
// and their ids are frozen in published releases, so they cannot be renamed.
export const safeCaseId = (id) => typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9-]{0,99}$/.test(id)

// Historical reachability informs rotation only. It never certifies a
// current release. Skip ambiguous clients, dates, ids and unsupported reads.
export function historicalReport(r, file, release) {
  if (r?.schema_version !== 1 || !isRelease(r.release) || !safeId(r.surface) ||
      !Object.hasOwn(registry.surface_deployments, r.surface) ||
      !['failed','partial','passed'].includes(r.verdict) || typeof r.ran_by !== 'string' || !r.ran_by.trim() ||
      !/^\d{4}-\d\d-\d\d$/.test(r.ran_at) || !Number.isFinite(Date.parse(r.ran_at)) ||
      new Date(r.ran_at).toISOString().slice(0, 10) !== r.ran_at ||
      r.ran_at < r.release.slice(1, 11).replaceAll('.', '-') || r.ran_at > release.slice(1, 11).replaceAll('.', '-') ||
      file !== `${r.release}-${r.surface}.json` || releaseOrder.compare(r.release, release) >= 0 ||
      !Array.isArray(r.results) || new Set(r.results.map((x) => x?.id)).size !== r.results.length ||
      r.results.some((x) => !x?.id || typeof x.note !== 'string' || !x.note.trim())) return false
  return r.surface === 'claude-code-user' ? ['claude', 'claude-code'].includes(r.client) :
    r.surface === 'cursor-primary' ? r.client === 'cursor' : r.surface.startsWith('codex-') && r.client === 'codex'
}

export function historicalPositive(x, bank = approved) {
  const entry = bank.byId.get(x?.id)
  if (!entry?.should_trigger) return false
  const loaded = (a) => a?.id === x.id && a.outcome === 'fired' && (a.loaded_skills !== undefined
    ? Array.isArray(a.loaded_skills) && a.loaded_skills.includes(entry.skill)
    : typeof a.note === 'string' && (a.note.match(/[a-z0-9][a-z0-9-]*/gi) || []).includes(entry.skill) &&
      !/\b(?:never|did not|not loaded|not fired)\b/i.test(a.note))
  if (!loaded(x)) return false
  if (!['attempts', 'attempt_count', 'passing_attempt_count'].some((k) => k in x)) return true
  if (!Array.isArray(x.attempts) || x.attempts.length !== 3 || x.attempt_count !== 3 || x.attempts.some((a) => a?.id !== x.id)) return false
  const count = x.attempts.filter(loaded).length
  return count >= 2 && x.passing_attempt_count === count && !loaded(x.attempts[0])
}

function earlierPositives(release, bank) {
  const proven = new Set()
  const dir = join(HARNESS, 'state/canaries')
  if (!bank.files && !existsSync(dir)) return proven
  const paths = bank.files ? [...bank.files.keys()].filter(history) :
    readdirSync(dir).map((name) => 'state/canaries/' + name).filter(history)
  for (const path of paths) {
    const file = path.slice('state/canaries/'.length)
    let r
    try { r = evidenceJson(bank.files ? bank.files.get(path) : readFileSync(join(HARNESS, path))) } catch { continue }
    if (!historicalReport(r, file, release)) continue
    for (const x of r.results) {
      if (historicalPositive(x, bank)) proven.add(bank.byId.get(x.id).skill)
    }
  }
  return proven
}

export function canarySheet(release = approvedRelease, priorClients = []) {
  if (!isRelease(release)) throw new Error('Expected a versioned release id.')
  const bank = release === approvedRelease ? approved : catalog(null)
  const { suites, byId } = bank
  const changed = changedSkills(release)
  const proven = earlierPositives(release, bank)
  // Only used to reconstruct a historical sheet from a corroborated run.
  for (const results of priorClients) {
    for (const r of results) {
      const entry = byId.get(r?.id)
      if (entry && historicalPositive(r, bank)) proven.add(entry.skill)
    }
  }
  const unproven = suites.filter((s) => !proven.has(s) && !STATIC_ADAPTER_INVARIANTS.has(s))
  // Filter after the draw to preserve the original rotation.
  const tier3 = rotation(suites.filter((s) => !(s in TIER1) && !unproven.includes(s)), 3, release)
    .filter((s) => !STATIC_ADAPTER_INVARIANTS.has(s))
  const skills = [...new Set([...Object.keys(TIER1).filter((s) => suites.includes(s)), ...changed.skills, ...unproven, ...tier3])]
  const cases = skills.flatMap((skill) => pick(skill, bank).map((c) => ({
    id: c.id, skill, prompt: c.prompt, role: c.role, load_bearing: c.load_bearing,
    should_trigger: c.should_trigger === true, expected_route: c.expected_route || null,
  })))
  if (new Set(cases.map((c) => c.id)).size !== cases.length) throw new Error('Duplicate id on the selected canary sheet.')
  for (const id of ['strategy-trigger-001', 'strategy-trigger-011', 'verification-trigger-001', 'verification-trigger-005', 'verification-trigger-013']) {
    const c = cases.find((row) => row.id === id)
    if (!c || !byId.get(id) || c.skill !== (id.startsWith('strategy-') ? 'strategy-brief' : 'verification-loop') ||
        c.should_trigger !== (id !== 'verification-trigger-013') || !c.prompt?.trim()) {
      throw new Error('Missing or ambiguous core route on the release sheet.')
    }
  }
  const sheet = { schema_version: 1, release, skills, cases }
  const sheet_sha256 = createHash('sha256').update(JSON.stringify(sheet)).digest('hex')
  return { ...sheet, sheet_sha256, changed, unproven, source_commit: bank.files ? registry.latest_approved_release.source_commit : null }
}
