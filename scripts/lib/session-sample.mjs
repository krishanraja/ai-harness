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
import { HIS_WORDS, buildIndex, provenance, search } from './recall.mjs'
import { leaks } from './redact.mjs'
import { parseYaml } from './yaml.mjs'

// what may be read
/**
 * The registry marks this project as in scope because the fleet uses its
 * engines. Control Center lists it as one of his personal projects, and the
 * terms keep a personal project's lane out.
 */
export const PERSONAL_LANES = ['music-watcher']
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
export const loadRegistry = (root) => registryIndex(parseYaml(readFileSync(join(root, 'state/fleet.yaml'), 'utf8')))

/**
 * Why a session may not be read, or null when it may. Every repository on it
 * has to be work: with one private repository beside a work one, nobody can
 * tell which of the two a turn was about.
 */
export function whyDropped(session, registry) {
  if (!session.repositories.length) return 'none'
  const why = session.repositories.map((name) => {
    const entry = registry.get(name.replace(/^https:\/\/github\.com\//i, '').replace(/\.git$/i, '').toLowerCase())
    if (!entry) return 'unknown'
    if (entry.scope === 'personal' || PERSONAL_LANES.includes(entry.name)) return 'personal'
    return entry.scope === 'in' ? null : 'outside'
  })
  return ['personal', 'outside', 'unknown'].find((w) => why.includes(w)) || null
}

// what the input may hold
const FIELDS = { file: ['schema_version', 'sessions'], session: ['id', 'title', 'client', 'repositories', 'corrections'], correction: ['at', 'lesson'] }
const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
const filled = (v) => typeof v === 'string' && v.trim().length > 0

/**
 * Every reason to refuse the input, named by its place and never by its
 * content. An unlisted field is refused whatever it is called, because a list
 * of forbidden names would miss the next one. `reading` is false before anyone
 * has been told which sessions may be read, and then a correction is refused too.
 */
export function inputProblems(input, { reading = true } = {}) {
  const problems = []
  const extra = (value, allowed, where) => {
    const n = Object.keys(value).filter((k) => !allowed.includes(k)).length
    if (n) problems.push(`${where} holds ${n} field${n === 1 ? '' : 's'} outside the format, and the format has no place for his exact words. The only fields are ${allowed.join(', ')}.`)
  }
  if (!isObject(input) || input.schema_version !== 1 || !Array.isArray(input.sessions)) return ['The file must be one object with schema_version 1 and a list called sessions.']
  extra(input, FIELDS.file, 'The file')
  const ids = new Set()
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
      if (provenance(c.lesson) === HIS_WORDS) problems.push(`${at} quotes him. Write the lesson in your own words.`)
      // The intake refuses the same text, so a lesson that fails here could not be sent either.
      if (leaks(c.lesson)) problems.push(`${at} holds something that looks like a person's name, an address, a path or a secret. Write it without.`)
    })
  })
  return problems
}

// the plan: what may be read, and which of it is
const digest = (s) => createHash('sha256').update(s).digest('hex')
const byReason = (list) => Object.keys(DROPPED).map((reason) => ({ reason, sessions: list.filter((r) => r === reason).length })).filter((r) => r.sessions)

/** The sample is chosen by a hash of each id, so the session that reads cannot choose what it reads. */
export function plan(input, registry, size) {
  const why = input.sessions.map((s) => whyDropped(s, registry))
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

/** The closest record dated within a day either side of a correction, with how alike they are, or null. */
export function closestRecord(correction, docs) {
  const lesson = { id: '\u0000lesson', class: 'correction', repo: null, dated: correction.at.slice(0, 10), text: correction.lesson, also_in: [] }
  const found = search(buildIndex([...docs, lesson]), lesson.text, { limit: Infinity })
  const self = found.find((r) => r.id === lesson.id)
  const near = found.find((r) => r.id !== lesson.id && Math.abs(dayOf(r.dated) - dayOf(lesson.dated)) <= DAY)
  return self && near ? { id: near.id, dated: near.dated, class: near.class, share: Number((near.score / self.score).toFixed(2)) } : null
}

/** The whole report as data. A session counts as examined only when its corrections list is there, even if empty. */
export function count(input, registry, docs) {
  const why = input.sessions.map((s) => whyDropped(s, registry))
  const kept = input.sessions.filter((_, i) => !why[i])
  const examined = kept.filter((s) => s.corrections)
  const clients = {}
  const missing = []
  for (const s of examined) {
    const c = clients[s.client] ||= { sessions: 0, corrections: 0, unrecorded: 0 }
    c.sessions++
    for (const correction of s.corrections) {
      c.corrections++
      const closest = closestRecord(correction, docs)
      if (closest && closest.share >= SAME) continue
      c.unrecorded++
      // The key is the same on every run, so sending one lesson twice records it once.
      missing.push({ client: s.client, ...correction, event_id: `session-sample-${digest(`${s.id}\n${correction.at}`).slice(0, 24)}`, closest: closest && closest.share >= CLOSE ? closest : null })
    }
  }
  return {
    schema_version: 1, covers: 'cloud sessions only', measured: examined.length > 0,
    offered: input.sessions.length, examined: examined.length, allowed_not_read: kept.length - examined.length,
    dropped: byReason(why), read_but_not_allowed: input.sessions.filter((s, i) => why[i] && s.corrections).length,
    clients, unrecorded: missing,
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
  if (!r.measured) out.push('No session was examined, so nothing was measured. This is not a count of zero.')
  for (const [name, c] of Object.entries(r.clients).sort(([a], [b]) => a.localeCompare(b))) {
    out.push(c.corrections
      ? `${name}: ${n(c.corrections, 'correction')} found in ${n(c.sessions, 'session')}. No record holds ${c.unrecorded} of them.`
      : `${name}: ${n(c.sessions, 'session')} ${were(c.sessions)} read and held no correction.`)
  }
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
