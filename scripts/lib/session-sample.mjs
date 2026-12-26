/**
 * The weekly count of corrections that no tool recorded: the part that keeps
 * its terms (contract/closing-the-loops.md, section 3).
 *
 * A cloud session reads the sessions. This code never sees a transcript. It
 * decides which sessions may be read, refuses input that could hold his exact
 * words, and counts the corrections for which the ledger has no record.
 *
 * Everything here is pure except loadRegistry and insideRepository, which only read.
 */

import { createHash } from 'node:crypto'
import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { CLASSES, HIS_WORDS, buildIndex, provenance, search } from './recall.mjs'
import { leaks } from './redact.mjs'
import { parseYaml } from './yaml.mjs'

// what may be read
export const DROPPED = {
  none: 'no repository was attached, so nothing shows that it was work',
  unknown: 'a repository was attached that the list of his repositories does not name',
  personal: 'a personal project was attached',
  outside: 'a repository was attached that is listed as outside his work',
}

/** Every name a repository in the registry goes by, in lower case, with its owner, mapped to its entry. */
export function registryIndex(fleet) {
  const byName = new Map()
  for (const r of fleet.registry || []) for (const n of [r.name, ...(r.aliases || [])]) byName.set(`${fleet.owner}/${n}`.toLowerCase(), r)
  if (!byName.size) throw new Error('state/fleet.yaml lists no repository, so no session can be shown to be work.')
  return byName
}
/** Whether a lane Control Center lists is this repository, by any name it goes by. */
const goesBy = (entry, lane) => [entry.name, ...(entry.aliases || [])].some((n) => n.toLowerCase() === lane.toLowerCase())
export const loadRegistry = (root) => registryIndex(parseYaml(readFileSync(join(root, 'state/fleet.yaml'), 'utf8')))

const entryOf = (name, registry) => registry.get(name.replace(/^https:\/\/github\.com\//i, '').replace(/\.git$/i, '').toLowerCase())

/**
 * Why a session may not be read, or null when it may. Every repository on it
 * has to be work: with one private repository beside a work one, nobody can
 * tell which of the two a turn was about. A personal project can be in scope,
 * because the fleet uses its engines, so its mark counts as well as its scope.
 * `lanes` is Control Center's own list, which can be ahead of the marks here.
 */
export function whyDropped(session, registry, lanes = []) {
  if (!session.repositories.length) return 'none'
  const why = session.repositories.map((name) => {
    const entry = entryOf(name, registry)
    if (!entry) return 'unknown'
    if (entry.scope === 'personal' || entry.personal_lane === true || lanes.some((l) => goesBy(entry, l))) return 'personal'
    return entry.scope === 'in' ? null : 'outside'
  })
  return ['personal', 'outside', 'unknown'].find((w) => why.includes(w)) || null
}

// what the input may hold
const FIELDS = { file: ['schema_version', 'personal_lanes', 'sessions'], session: ['id', 'title', 'client', 'repositories', 'corrections'], correction: ['at', 'lesson'] }
const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
const filled = (v) => typeof v === 'string' && v.trim().length > 0

// A quotation is refused whoever it is credited to: a lesson has no need of
// one, and a guess about whose words they are would let his through. One or two
// quoted words can be a button or a file, so they pass unless the search's own
// test says that they are his. A mark that never closes counts to the end.
const words = (s) => s.split(/\s+/).filter(Boolean).length
export function quotes(text) {
  // Between two double marks the text is quoted, and between a pair and the next it is not.
  const doubled = text.split(/["\u201c\u201d\u201e\u00ab\u00bb]/).filter((_, i) => i % 2)
  const single = [...text.matchAll(/(?<![\p{L}\p{N}])['\u2018](?=\S)(.*?\S)['\u2019](?![\p{L}\p{N}])/gsu)].map((m) => m[1])
  return [...doubled, ...single].some((q) => words(q) >= 3) || provenance(text) === HIS_WORDS
}

const UNIT = '(?:(?:US|Australian)\\s)?(?:pounds?|dollars?|euros?|quid|rupees?|pence|GBP|USD|EUR|AUD|INR|CHF)\\b'
const MONEY = new RegExp(`[\u00a3$\u20ac\u20b9\u00a5]\\s?\\d|\\b(?:GBP|USD|EUR|AUD|INR|CHF)\\s?\\d|(?:\\d\\s?(?:k|m|bn)?|\\b(?:hundred|thousand|million|billion))\\s?${UNIT}`, 'i')

/**
 * The redaction patterns leave two capitalised words alone when they open a
 * sentence. Here they are read as a name as well, because a lesson can simply
 * be reworded. On 26 December 2026 that refused 2 more of the 241 corrections
 * on file. One capitalised word alone cannot be told from any other word.
 */
const named = (text) => leaks(text) || leaks(text.replace(/(^|[.!?]\s+)(?=[A-Z])/g, '$1so '))

/**
 * Every reason to refuse the input, named by its place and never by its
 * content. An unlisted field is refused whatever it is called, because a list
 * of forbidden names would miss the next one. `reading` is false before anyone
 * has been told which sessions may be read, and then a correction is refused too.
 */
export function inputProblems(input, registry, { reading = true } = {}) {
  const problems = []
  const extra = (value, allowed, where) => {
    const n = Object.keys(value).filter((k) => !allowed.includes(k)).length
    if (n) problems.push(`${where} holds ${n} field${n === 1 ? '' : 's'} outside the format, and the format has no place for his exact words. The only fields are ${allowed.join(', ')}.`)
  }
  if (!isObject(input) || input.schema_version !== 1 || !Array.isArray(input.sessions)) return ['The file must be one object with schema_version 1 and a list called sessions.']
  extra(input, FIELDS.file, 'The file')
  // His personal projects are listed in Control Center. Without that list, or
  // with a project on it that no repository here goes by, nobody can tell which
  // sessions belong to one, and then nothing may be read.
  const entries = [...new Set(registry.values())]
  if (!Array.isArray(input.personal_lanes) || !input.personal_lanes.length || !input.personal_lanes.every(filled)) problems.push('The file needs personal_lanes, the list of his personal projects as Control Center gives it.')
  else {
    const unknown = input.personal_lanes.filter((l) => !entries.some((e) => goesBy(e, l))).length
    if (unknown) problems.push(`personal_lanes holds ${unknown} name${unknown === 1 ? '' : 's'} that no repository in state/fleet.yaml goes by, so nobody can tell which sessions belong there. Read nothing until the registry names the repository.`)
  }
  const ids = new Set()
  // Where the registry keeps a repository's money private, a bare number can be a sum.
  const figuresPrivate = (s) => Array.isArray(s.repositories) && s.repositories.some((name) => filled(name) && entryOf(name, registry)?.figures === 'private')
  input.sessions.forEach((s, i) => {
    const where = `Session ${i + 1}`
    if (!isObject(s)) { problems.push(`${where} is not an object.`); return }
    extra(s, FIELDS.session, where)
    for (const f of ['id', 'title', 'client']) if (!filled(s[f])) problems.push(`${where} has no ${f}.`)
    if (filled(s.client) && !/^[a-z0-9][a-z0-9_.-]{0,39}$/i.test(s.client)) problems.push(`${where} has a client that is not a short name such as web_claude_ai.`)
    if (ids.has(s.id)) problems.push(`${where} repeats the id of an earlier session.`)
    ids.add(s.id)
    if (!Array.isArray(s.repositories) || !s.repositories.every(filled)) problems.push(`${where} needs a list called repositories, which is empty when none was attached.`)
    if (s.corrections === undefined) return
    if (!reading) { problems.push(`${where} already holds corrections. Ask which sessions may be read before reading any.`); return }
    if (!Array.isArray(s.corrections)) { problems.push(`${where} needs corrections to be a list, which is empty when it was read and held none.`); return }
    s.corrections.forEach((c, j) => {
      const at = `${where}, correction ${j + 1}`
      if (!isObject(c)) { problems.push(`${at} is not an object.`); return }
      extra(c, FIELDS.correction, at)
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z$/.test(c.at || '') || Number.isNaN(Date.parse(c.at))) problems.push(`${at} needs its time in UTC, such as 2026-12-20T09:30:00Z.`)
      if (typeof c.lesson !== 'string' || c.lesson.length < 12 || c.lesson.length > 600) { problems.push(`${at} needs a lesson of 12 to 600 characters.`); return }
      if (quotes(c.lesson)) problems.push(`${at} holds a quotation. Write the lesson in your own words, with nothing quoted.`)
      if (MONEY.test(c.lesson)) problems.push(`${at} holds an amount of money. Write it without.`)
      else if (figuresPrivate(s) && /\d/.test(c.lesson)) problems.push(`${at} holds a number, and the registry keeps the figures of a repository on that session private. Write it without.`)
      if (named(c.lesson)) problems.push(`${at} holds something that looks like a person's name, an address, a path or a secret. Write it without.`)
    })
  })
  return problems
}

// the plan: what may be read, and which of it is
const digest = (s) => createHash('sha256').update(s).digest('hex')
const byReason = (list) => Object.keys(DROPPED).map((reason) => ({ reason, sessions: list.filter((r) => r === reason).length })).filter((r) => r.sessions)

/** The sample is chosen by a hash of each id, so the session that reads cannot choose what it reads. */
export function plan(input, registry, size) {
  const why = input.sessions.map((s) => whyDropped(s, registry, input.personal_lanes))
  const allowed = input.sessions.filter((_, i) => !why[i]).map((s) => s.id).sort((a, b) => digest(a).localeCompare(digest(b)))
  return { offered: input.sessions.length, dropped: byReason(why), allowed: allowed.length, read: allowed.slice(0, size) }
}

// the count
const DAY = 86400000
const dayOf = (iso) => Date.parse(String(iso).slice(0, 10))

/**
 * How alike a record and a lesson must be to count as the same correction: the
 * record's search score, as a share of what the lesson scores against itself.
 * On 26 December 2026 each of the 273 corrections and preferences on file was
 * compared with its nearest neighbour within a day, and one session read about
 * thirty of the closest pairs. Above 0.3 nearly all were one lesson in two
 * wordings; from 0.24 to 0.3 about half were. So a lesson counted as missing can still be on file in other words, and
 * the report names the closest record for a reader to check.
 */
export const SAME = 0.3
export const CLOSE = 0.2
/**
 * The other kinds a tool can file a lesson under. A correction filed as a
 * failure was captured, so it is no missing record, and sending it again would
 * make one lesson two. It is counted apart, because it was not recorded as his.
 */
export const OTHER_KINDS = ['failure', 'missed_trigger', 'false_trigger', 'contradiction', 'repeated_manual_step', 'friction', 'successful_pattern']
export const SEARCHED = [...CLASSES, ...OTHER_KINDS]

/**
 * The closest record dated within a day either side of a correction, with how
 * alike they are, or null. A record of what he wants that is close enough comes
 * before a closer one of another kind.
 */
export function closestRecord(correction, docs) {
  const lesson = { id: '\u0000lesson', class: 'correction', repo: null, dated: correction.at.slice(0, 10), text: correction.lesson, also_in: [] }
  const found = search(buildIndex([...docs, lesson]), lesson.text, { limit: Infinity })
  const self = found.find((r) => r.id === lesson.id)
  if (!self) return null
  const near = found.filter((r) => r.id !== lesson.id && Math.abs(dayOf(r.dated) - dayOf(lesson.dated)) <= DAY)
    .map((r) => ({ id: r.id, dated: r.dated, class: r.class, share: Number((r.score / self.score).toFixed(2)) }))
  return near.find((r) => r.share >= SAME && CLASSES.includes(r.class)) || near[0] || null
}

/**
 * The whole report as data. A session counts as examined only when its
 * corrections list is there, even if empty, and only when the plan chose it:
 * the plan is worked out again from the same list and size, so a session the
 * reader picked for itself shows up here and stays out of the numbers.
 */
export function count(input, registry, docs, size) {
  const why = input.sessions.map((s) => whyDropped(s, registry, input.personal_lanes))
  const kept = input.sessions.filter((_, i) => !why[i])
  const chosen = new Set(plan(input, registry, size).read)
  const read = kept.filter((s) => s.corrections)
  const examined = read.filter((s) => chosen.has(s.id))
  const clients = {}
  const missing = []
  const otherKind = []
  for (const s of examined) {
    const c = clients[s.client] ||= { sessions: 0, corrections: 0, unrecorded: 0, other_kind: 0 }
    c.sessions++
    for (const correction of s.corrections) {
      c.corrections++
      const closest = closestRecord(correction, docs)
      if (closest && closest.share >= SAME) {
        if (CLASSES.includes(closest.class)) continue
        c.other_kind++
        otherKind.push({ client: s.client, at: correction.at, closest })
        continue
      }
      c.unrecorded++
      // The key is the same on every run, so sending one lesson twice records it once.
      missing.push({ client: s.client, ...correction, event_id: `session-sample-${digest(`${s.id}\n${correction.at}`).slice(0, 24)}`, closest: closest && closest.share >= CLOSE ? closest : null })
    }
  }
  return {
    schema_version: 1, covers: 'cloud sessions only', measured: examined.length > 0,
    offered: input.sessions.length, examined: examined.length, allowed_not_read: kept.length - read.length,
    dropped: byReason(why), read_but_not_allowed: input.sessions.filter((s, i) => why[i] && s.corrections).length,
    read_outside_sample: read.length - examined.length,
    clients, unrecorded: missing, other_kind: otherKind,
  }
}

// words
const n = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`
const were = (count) => (count === 1 ? 'was' : 'were')

export function renderPlan(p) {
  const out = [`${n(p.offered, 'session')} offered. ${p.allowed} may be read.`]
  for (const d of p.dropped) out.push(`${n(d.sessions, 'session')} must not be opened: ${DROPPED[d.reason]}.`)
  if (p.read.length) out.push(`Read ${p.read.length === 1 ? 'this one' : `these ${p.read.length}`} and no other:`, ...p.read.map((id) => `  ${id}`))
  else out.push('Read nothing. No session on the list can be shown to be work.')
  return out.join('\n') + '\n'
}

export function renderCount(r) {
  const droppedCount = r.dropped.reduce((a, d) => a + d.sessions, 0)
  const out = [
    'Corrections that no tool recorded. This covers cloud sessions only.',
    `Sessions offered: ${r.offered}. Sessions examined: ${r.examined}. Sessions dropped: ${droppedCount}. Sessions allowed and not read: ${r.allowed_not_read}.`,
    ...r.dropped.map((d) => `  ${d.sessions} dropped: ${DROPPED[d.reason]}.`),
  ]
  if (r.read_but_not_allowed) out.push(`${n(r.read_but_not_allowed, 'dropped session')} arrived with corrections, so ${r.read_but_not_allowed === 1 ? 'it was' : 'they were'} read against the terms. Their content is left out of this report.`)
  if (r.read_outside_sample) out.push(`${n(r.read_outside_sample, 'session')} arrived with corrections although the plan did not choose ${r.read_outside_sample === 1 ? 'it' : 'them'}. ${r.read_outside_sample === 1 ? 'It is' : 'They are'} left out of every number below, because the reader must not pick the sample.`)
  if (!r.measured) out.push('No session was examined, so nothing was measured. This is not a count of zero.')
  for (const [name, c] of Object.entries(r.clients).sort(([a], [b]) => a.localeCompare(b))) {
    out.push(c.corrections
      ? `${name}: ${n(c.corrections, 'correction')} found in ${n(c.sessions, 'session')}. No record holds ${c.unrecorded} of them.${c.other_kind ? ` ${c.other_kind} ${were(c.other_kind)} filed as another kind of record, and not as a correction.` : ''}`
      : `${name}: ${n(c.sessions, 'session')} ${were(c.sessions)} read and held no correction.`)
  }
  for (const o of r.other_kind) out.push(`Filed as another kind: the correction of ${o.at} (${o.client}) matches ${o.closest.id} (${o.closest.class}, ${o.closest.dated}). Do not send it again.`)
  for (const [i, m] of r.unrecorded.entries()) {
    out.push('', `${i + 1}. ${m.at}, ${m.client}, event ${m.event_id}`, `   ${m.lesson}`,
      `   ${m.closest ? `The closest record within a day is ${m.closest.id} (${m.closest.class}, ${m.closest.dated}). Read it before sending this one: it may be the same lesson.` : 'No record within a day is close to it.'}`)
  }
  return out.join('\n') + '\n'
}

// where it may read and write
/**
 * Whether a path, once every link is followed, sits inside a git checkout or
 * under `root`. A path that does not exist yet is judged by its nearest folder
 * that does.
 */
export function insideRepository(path, root) {
  let at = resolve(path)
  // A link to a file that is not there yet would be created wherever it points, so it is refused outright.
  if (!existsSync(at) && lstatSync(at, { throwIfNoEntry: false })) return true
  while (!existsSync(at)) at = dirname(at)
  at = realpathSync(at)
  const home = realpathSync(root)
  for (;; at = dirname(at)) {
    if (at === home || existsSync(join(at, '.git'))) return true
    if (dirname(at) === at) return false
  }
}
