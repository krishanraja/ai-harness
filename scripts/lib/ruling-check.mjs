/**
 * Whether a ruling line has been checked against the session it came from.
 *
 * The session that makes a change writes the line "Ruling (Krish, DATE): ..."
 * on its own commit, so the line alone proves nothing about what Krish said. A
 * different session reads the platform's record of the first one and leaves one
 * row here for each line. A row never holds his words.
 *
 * Everything here is pure: text in, rows or sentences out. fileAt is given its git. scripts/ruling-check.mjs
 * owns git and the file, and scripts/judge.mjs owns what a ruling overrules.
 */

import { rulingKey, unwrap } from './observe-parse.mjs'

export const ATTESTATIONS = 'state/ruling-attestations.jsonl'
export const VERDICTS = ['matched', 'not found', 'could not read']
export const HOW = ['typed', 'chose from options']

// the line, and the session it came from
/** The one form the judge panel accepts. Any other wording overrules nothing, so there is nothing to check. */
const RULING_LINE = /^Ruling \(Krish, (\d{4}-\d{2}-\d{2})\):\s+(\S.*)$/u
const SESSION = /^session_[A-Za-z0-9]{8,64}$/
const TRAILER = /^Claude-Session:[ \t]*(\S+)/i

export const NOT_CHECKABLE = {
  none: 'the commit names no session',
  other: 'the commit names something that is not a cloud session',
  several: 'the commit joins the work of several sessions and names none of them under this line',
}

/** The cloud session a trailer's value names, or null. Only claude.ai can serve it to another session. */
export const cloudSession = (value) => {
  const id = String(value).match(/^https:\/\/claude\.ai\/code\/([A-Za-z0-9_]+)(?:[/?#].*)?$/)?.[1]
  return id && SESSION.test(id) ? id : null
}

/**
 * The trailer that belongs to the line at `at`. GitHub joins a pull request's
 * commits into one message, each under a "* subject" line with its own trailer,
 * so the right one is the next trailer inside the same part. A message that
 * names a single session throughout can only mean that one.
 */
function sessionFor(lines, at) {
  const starts = (i) => /^\* \S/.test(lines[i]) && !lines[i - 1]?.trim() && !lines[i + 1]?.trim()
  let named = null
  for (let i = at + 1; i < lines.length && !named && !starts(i); i++) named = lines[i].match(TRAILER)?.[1] || null
  if (!named) {
    const all = [...new Set(lines.map((l) => l.match(TRAILER)?.[1]).filter(Boolean))]
    if (all.length > 1) return { session: null, why: 'several' }
    named = all[0] || null
  }
  if (!named) return { session: null, why: 'none' }
  const session = cloudSession(named)
  return session ? { session, why: null } : { session: null, why: 'other' }
}

/**
 * Every ruling line in one commit message: the line as the panel reads it, the
 * whole ruling when it was wrapped, the session it came from, and its id. The
 * id is the ledger's own key for a ruling, so the same words on the same date
 * are one line however many commits repeat them.
 */
export function rulingLines(message) {
  const text = String(message).replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const out = []
  let at = 0
  lines.forEach((raw, i) => {
    const m = raw.trim().match(RULING_LINE)
    if (m) {
      const words = unwrap(text, at, m[2]).slice(0, 600)
      out.push({ line: raw.trim(), id: rulingKey(words, m[1]), dated: m[1], words, ...sessionFor(lines, i) })
    }
    at += raw.length + 1
  })
  return out
}

/** The `git log` format commitsFrom reads: hash, parents, commit time, message. */
export const LOG_FORMAT = '%x1e%H%x1f%P%x1f%cI%x1f%B'

/** One entry for each ruling line in a log, newest commit first, as git prints it. Merges and steward commits are left out, because the panel ignores their rulings too. */
export function rulingsInLog(log) {
  const byId = new Map()
  for (const record of String(log).split('\u001e').filter((r) => r.trim())) {
    const [commit, parents = '', committed = '', body = ''] = record.split('\u001f')
    if (parents.trim().split(/\s+/).length > 1 || /^Harness-Steward:/im.test(body)) continue
    for (const l of rulingLines(body)) {
      const seen = byId.get(l.id)
      // The oldest commit wins, because later ones usually copy the line from it.
      byId.set(l.id, {
        id: l.id, dated: l.dated, words: l.words, commit, committed: new Date(committed).toISOString(), session: l.session, why: l.why,
        commits: new Map([...(seen?.commits || []), [commit, new Date(committed).toISOString().slice(0, 10)]]), sessions: new Set([...(seen?.sessions || []), ...(l.session ? [l.session] : [])]),
      })
    }
  }
  return byId
}

/** The file as one commit holds it, or null when that commit has none. A commit that cannot be read makes `git` throw. */
export const fileAt = (commit, git) => (git('ls-tree', '--name-only', commit, '--', ATTESTATIONS).trim() ? git('show', `${commit}:${ATTESTATIONS}`) : null)

// the rows
const FIELDS = {
  file: ['schema_version', 'checked_by', 'findings'],
  finding: ['id', 'verdict', 'at', 'how'],
  row: ['id', 'commit', 'written_by', 'checked_by', 'his_turn_at', 'how', 'verdict', 'checked_on'],
}
const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
const isTime = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(v) && !Number.isNaN(Date.parse(v))
const isDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))
const extra = (value, allowed) => Object.keys(value).filter((k) => !allowed.includes(k)).length
const turnProblems = (at, how, verdict, given) => (verdict === 'matched'
  ? [...(isTime(at) ? [] : ['needs the time of his turn in UTC, such as 2026-12-20T09:30:00Z.']), ...(HOW.includes(how) ? [] : [`needs how he gave it: ${HOW.join(' or ')}.`])]
  : given ? ['found no matching turn, so it has no time and no way he gave it.'] : [])

/** Every reason a row cannot be trusted, by its place and never by its content. */
function rowProblems(row) {
  if (!isObject(row)) return ['is not an object.']
  const out = []
  if (extra(row, FIELDS.row) || FIELDS.row.some((f) => !(f in row))) out.push(`must hold exactly these fields: ${FIELDS.row.join(', ')}.`)
  if (!/^[0-9a-f]{16}$/.test(row.id) || !/^[0-9a-f]{40}$/.test(row.commit)) out.push('has an id or a commit of the wrong shape.')
  if (!SESSION.test(row.written_by) || !SESSION.test(row.checked_by)) out.push('does not name two cloud sessions.')
  else if (row.written_by === row.checked_by) out.push('was checked by the session that wrote the line, and no session marks its own work.')
  if (!VERDICTS.includes(row.verdict)) out.push(`needs a verdict: ${VERDICTS.join(', ')}.`)
  if (!isDay(row.checked_on)) out.push('needs the day it was checked.')
  return [...out, ...turnProblems(row.his_turn_at, row.how, row.verdict, row.his_turn_at !== null || row.how !== null)]
}

/** The rows of the file, oldest first. A bad row throws: a record nobody can read must not pass for an empty one. */
export function parseRows(text) {
  return String(text || '').split('\n').filter((l) => l.trim()).map((line, i) => {
    let row
    try { row = JSON.parse(line) } catch { throw new Error(`Row ${i + 1} of ${ATTESTATIONS} is not JSON.`) }
    const problems = rowProblems(row)
    if (problems.length) throw new Error(`Row ${i + 1} of ${ATTESTATIONS} ${problems[0]}`)
    return row
  })
}

/**
 * What the rows say about one line. The newest reading counts. An attempt that
 * could not read the session is no reading, so it never replaces one: a failed
 * visit must not lift a "not found".
 */
export function readingOf({ id, session }, rows) {
  const mine = rows.filter((r) => r.id === id)
  const last = mine.filter((r) => r.verdict !== 'could not read').at(-1)
  if (last?.verdict === 'matched') return { state: 'matched', clause: `checked against the session it came from on ${last.checked_on}: matched` }
  if (last) return { state: 'not found', clause: `checked on ${last.checked_on}: no such words were found in that session` }
  if (!session || mine.length) return { state: 'cannot be checked', clause: 'cannot be checked from the cloud', tried_on: mine.at(-1)?.checked_on || null }
  return { state: 'not checked', clause: 'not checked yet' }
}

// what is owed
/** The lines seen since a day, sorted by what is known about each. `sessions` is the reading list. */
export function owed(byId, rows, { since = null } = {}) {
  const recent = (l) => [...l.commits].filter(([, day]) => !since || day >= since).map(([commit]) => commit)
  const lines = [...byId.values()].filter((l) => recent(l).length).sort((a, b) => a.committed.localeCompare(b.committed) || a.id.localeCompare(b.id))
  const of = (state) => lines.filter((l) => readingOf(l, rows).state === state)
  const plain = ({ commits, sessions, why, ...l }) => l
  const open = of('not checked')
  return {
    since, lines: lines.length, commits: new Set(lines.flatMap(recent)).size, named: lines.filter((l) => l.session).length,
    matched: of('matched').length, not_found: of('not found').length, owed: open.length,
    sessions: [...new Set(open.map((l) => l.session))].map((session) => ({ session, lines: open.filter((l) => l.session === session).map(plain) })),
    cannot: of('cannot be checked').map((l) => {
      const tried = readingOf(l, rows).tried_on
      return { ...plain(l), reason: tried ? `a session tried on ${tried} and could not read it` : NOT_CHECKABLE[l.why] }
    }),
  }
}

const n = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

export function renderOwed(o) {
  const out = [
    `${n(o.lines, 'ruling line')} on ${n(o.commits, 'commit')}${o.since ? ` since ${o.since}` : ''}, with a repeated line counted once. ${o.named} of them came from a named cloud session.`,
    `Matched: ${o.matched}. Not found: ${o.not_found}. Waiting to be checked: ${o.owed}. Cannot be checked from the cloud: ${o.cannot.length}.`,
  ]
  const show = (l) => out.push(`  ${l.id}  commit ${l.commit.slice(0, 12)} at ${l.committed}`, `    Ruling (Krish, ${l.dated}): ${l.words}`)
  if (o.sessions.length) out.push('', `Open ${o.sessions.length === 1 ? 'this session' : `these ${o.sessions.length} sessions`} and no other:`)
  for (const s of o.sessions) { out.push('', s.session); s.lines.forEach(show) }
  if (o.cannot.length) out.push('', 'These lines cannot be checked from the cloud, and none of them counts as checked:')
  for (const l of o.cannot) { show(l); out.push(`    Why: ${l.reason}.`) }
  return out.join('\n') + '\n'
}

// what may be recorded
/**
 * The findings file turned into rows, or every reason to refuse it. An unlisted
 * field is refused whatever it is called, so the format has no place for his
 * words. The commit and the session that wrote the line come from git and never
 * from the file. `running` is the id the platform gives the session that runs this.
 */
export function rowsFrom(input, byId, { now = new Date(), running = null } = {}) {
  if (!isObject(input) || input.schema_version !== 1 || !Array.isArray(input.findings)) return { rows: [], problems: ['The file must be one object with schema_version 1 and a list called findings.'] }
  const problems = []
  if (extra(input, FIELDS.file)) problems.push(`The file holds a field outside the format, and the format has no place for his words. The only fields are ${FIELDS.file.join(', ')}.`)
  if (!SESSION.test(input.checked_by || '')) problems.push('The file needs checked_by, the id of the session that did the checking, such as session_0123456789.')
  else if (running && running.replace(/^[a-z]+_/, '') !== input.checked_by.replace(/^session_/, '')) problems.push('checked_by is not the session that is running this. Each session records only what it read itself.')
  if (!input.findings.length) problems.push('The file holds no finding.')
  const seen = new Set()
  const rows = input.findings.map((f, i) => {
    const say = (why) => problems.push(`Finding ${i + 1} ${why}`)
    if (!isObject(f)) { say('is not an object.'); return null }
    if (extra(f, FIELDS.finding)) say(`holds a field outside the format, and the format has no place for his words. The only fields are ${FIELDS.finding.join(', ')}.`)
    if (!VERDICTS.includes(f.verdict)) say(`needs a verdict: ${VERDICTS.join(', ')}.`)
    turnProblems(f.at, f.how, f.verdict, 'at' in f || 'how' in f).forEach(say)
    if (isTime(f.at) && Date.parse(f.at) > now.getTime()) say('has a time in the future.')
    const line = byId.get(f.id)
    if (seen.has(f.id)) say('repeats the id of an earlier finding.')
    seen.add(f.id)
    if (!line) { say('has an id that is no ruling line in this history.'); return null }
    if (!line.session) { say('is about a line that names no cloud session, so no session can have checked it.'); return null }
    // Every session that carried the line counts as its writer, whichever commit was first.
    if (line.sessions.has(input.checked_by)) say('was checked by a session that wrote the line, and no session marks its own work.')
    return { id: line.id, commit: line.commit, written_by: line.session, checked_by: input.checked_by, his_turn_at: f.at ?? null, how: f.how ?? null, verdict: f.verdict, checked_on: now.toISOString().slice(0, 10) }
  })
  return { rows: problems.length ? [] : rows, problems }
}

/**
 * Whether a change treats the file as a record. Rows are only added, and a
 * change that adds one carries nothing else, so no change can bring both a
 * ruling line and the row that vouches for it.
 */
export function changeProblems({ before, after, files }) {
  const problems = []
  if (!String(after ?? '').startsWith(before || '')) return [`${ATTESTATIONS} lost or changed a row. Rows are only ever added at the end.`]
  try { parseRows(after) } catch (e) { return [e.message] }
  const others = files.filter((f) => f !== ATTESTATIONS)
  if (parseRows(after).length > parseRows(before).length && others.length) problems.push(`This change adds rows to ${ATTESTATIONS} and also changes ${n(others.length, 'other file')}. A change that adds rows carries nothing else.`)
  return problems
}
