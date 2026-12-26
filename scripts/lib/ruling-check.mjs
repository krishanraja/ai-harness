/**
 * Whether a ruling line has been checked against the session it came from.
 *
 * The session that makes a change writes the line "Ruling (Krish, DATE): ..."
 * on its own commit, so the line alone proves nothing about what Krish said. A
 * different session reads the platform's record of the first one and leaves one
 * row here for each line. A row never holds his words.
 *
 * Everything here is pure: text in, rows or sentences out. fileAt and readingsAt are given their git. scripts/ruling-check.mjs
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
const TRAILER = /^\s*Claude-Session:[ \t]*(\S+)/i
/** Visits that could not read a session before a line stops being offered. */
export const TRIES = 3

export const NOT_CHECKABLE = {
  none: 'the commit names no session',
  other: 'the commit names something that is not a cloud session',
  doubled: 'the commit names more than one session for this line, so nothing says which one wrote it',
  several: 'the commit joins the work of several sessions and names none of them under this line',
}

/** The cloud session a trailer's value names, or null. Only claude.ai can serve it to another session. */
export const cloudSession = (value) => {
  const id = String(value).match(/^https:\/\/claude\.ai\/code\/([A-Za-z0-9_]+)(?:[/?#].*)?$/)?.[1]
  return id && SESSION.test(id) ? id : null
}

/** Every session some lines name, each once. A value that is no cloud session is kept with a mark, so it still counts as a second name. */
const namedIn = (lines) => [...new Set(lines.map((l) => l.match(TRAILER)?.[1]).filter(Boolean).map((v) => cloudSession(v) || `? ${v}`))]
const cloudOnly = (names) => names.filter((v) => SESSION.test(v))

/**
 * The session that belongs to the line at `at`, and everybody who may have
 * written it. GitHub joins a pull request's commits into one message, each
 * under a "* subject" line with its own trailer, so the whole of that part is
 * read. A part that names two sessions says nothing: the first could be a
 * stranger's. `writers` is every session the message names anywhere, because
 * the parts themselves are only text that the writing session typed.
 */
function sessionFor(lines, at) {
  const starts = (i) => /^\* \S/.test(lines[i]) && !lines[i - 1]?.trim() && !lines[i + 1]?.trim()
  let from = at
  while (from > 0 && !starts(from)) from--
  let to = at + 1
  while (to < lines.length && !starts(to)) to++
  const all = namedIn(lines)
  const here = namedIn(lines.slice(from, to))
  const writers = cloudOnly(all)
  const mine = here.length ? here : all
  const why = mine.length > 1 ? (here.length ? 'doubled' : 'several') : !mine.length ? 'none' : writers.includes(mine[0]) ? null : 'other'
  return { session: why ? null : mine[0], why, writers }
}

/**
 * The id of a ruling line: the ledger's own key, so the same words on the same
 * date are one line however many commits repeat them. That key reads only the
 * letters a to z and digits, so any other letter or symbol is spelled out
 * first. Without that, words could be added that the id does not notice.
 */
const lineId = (words, dated) => rulingKey(words.replace(/[^\x00-\x7F]/gu, (c) => (/[\p{L}\p{N}\p{S}]/u.test(c) ? ` u${c.codePointAt(0).toString(16)} ` : c)), dated)

/**
 * Every ruling line in one commit message: the line as the panel reads it, the
 * whole ruling when it was wrapped, the session it came from, and its id. No
 * word is cut, because a word left out here is a word nobody checks.
 */
export function rulingLines(message) {
  const text = String(message).replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const out = []
  let at = 0
  lines.forEach((raw, i) => {
    const m = raw.trim().match(RULING_LINE)
    if (m) {
      const words = unwrap(text, at, m[2])
      out.push({ line: raw.trim(), id: lineId(words, m[1]), dated: m[1], words, ...sessionFor(lines, i) })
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
      const day = new Date(committed).toISOString().slice(0, 10)
      const commits = new Map([...(seen?.commits || []), [commit, { day, writers: l.writers }]])
      // The oldest commit that names a session wins, because later ones usually copy the line from it.
      const from = seen?.session && !l.session ? seen : { id: l.id, dated: l.dated, words: l.words, commit, committed: new Date(committed).toISOString(), session: l.session, why: l.why }
      byId.set(l.id, { ...from, commits })
    }
  }
  return byId
}

/** Every session that had written or copied a line by a day. A later copy does not undo an earlier reading. */
const writersBy = (line, day) => new Set([...line.commits.values()].filter((c) => c.day <= day).flatMap((c) => c.writers))

/** The sessions named on the ordinary commits of a log. */
export const authorsIn = (log) => [...new Set(String(log).split('\u001e').filter((r) => r.trim()).map((r) => r.split('\u001f'))
  .filter(([, parents = '']) => parents.trim().split(/\s+/).length < 2).flatMap(([, , , body = '']) => namedIn(body.split(/\r?\n/))))]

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

/** Why git contradicts a row, or null. A row is typed text, so what it says about the line is compared with the history. */
export function rowFault(row, byId) {
  const line = byId.get(row.id)
  if (!line) return 'is about no ruling line in the history of main.'
  if (line.commit !== row.commit) return 'names another commit than the one the line came from.'
  if (line.session !== row.written_by) return 'names another writing session than the commit does.'
  if (writersBy(line, row.checked_on).has(row.checked_by)) return 'was checked by a session that wrote the line, and no session marks its own work.'
  return null
}

/** The rows that count, each with the date of its ruling. A row git contradicts counts for nothing, except that it never lifts a "not found". */
export function usableRows(rows, byId) {
  const kept = rows.filter((r) => r.verdict === 'not found' || !rowFault(r, byId)).map((r) => ({ ...r, dated: byId.get(r.id)?.dated }))
  return { rows: kept, ignored: rows.length - kept.length }
}

/** The rows that count at one commit, held against the history of that same commit. */
export function readingsAt(commit, git) {
  const rows = parseRows(fileAt(commit, git))
  return rows.length ? usableRows(rows, rulingsInLog(git('log', `--format=${LOG_FORMAT}`, commit, '--'))) : { rows, ignored: 0 }
}

const isReading = (r) => r.verdict !== 'could not read'

/**
 * What the rows say about one line. The newest reading counts, and an earlier
 * one that disagrees is always named, so nobody can turn a line round unseen.
 * An attempt that could not read the session is no reading: it never replaces
 * one, and the line stays on offer until TRIES of them have failed.
 */
export function readingOf({ id, session, dated }, rows) {
  const mine = rows.filter((r) => r.id === id)
  const last = mine.filter(isReading).at(-1)
  if (last) {
    const other = mine.filter((r) => isReading(r) && r.verdict !== last.verdict).at(-1)
    const found = last.verdict === 'matched'
    const turned = other ? `, although a check on ${other.checked_on} ${found ? 'did not find it' : 'matched it'} (the newer check was made by ${last.checked_by}, the earlier one by ${other.checked_by})` : ''
    return { state: last.verdict, disputed: !!other, clause: (found ? `checked against the session it came from on ${last.checked_on}: matched` : `checked on ${last.checked_on}: no such words were found in that session`) + turned }
  }
  const latest = new Map(rows.filter((r) => isReading(r) && dated && r.dated === dated).map((r) => [r.id, r.verdict]))
  const near = [...latest.values()].includes('not found') ? ', and another ruling line with the same date was checked and not found' : ''
  const tried = { tries: mine.length, tried_on: mine.at(-1)?.checked_on || null }
  if (!session || mine.length >= TRIES) return { state: 'cannot be checked', clause: `cannot be checked from the cloud${near}`, ...tried }
  return { state: 'not checked', clause: `not checked yet${near}`, ...tried }
}

// what is owed
/** The lines seen since a day, sorted by what is known about each. `sessions` is the reading list, with the sessions nobody has tried first. */
export function owed(byId, rows, { since = null, ignored = 0 } = {}) {
  const recent = (l) => [...l.commits].filter(([, c]) => !since || c.day >= since).map(([commit]) => commit)
  const every = [...byId.values()].map((l) => ({ ...l, reading: readingOf(l, rows) })).sort((a, b) => a.committed.localeCompare(b.committed) || a.id.localeCompare(b.id))
  const lines = every.filter((l) => recent(l).length)
  const of = (state, from = lines) => from.filter((l) => l.reading.state === state)
  const plain = ({ commits, why, reading, ...l }) => ({ ...l, ...(reading.tries ? { tries: reading.tries, tried_on: reading.tried_on } : {}) })
  const open = of('not checked').sort((a, b) => a.reading.tries - b.reading.tries)
  return {
    since, lines: lines.length, commits: new Set(lines.flatMap(recent)).size, named: lines.filter((l) => l.session).length,
    matched: of('matched').length, not_found: of('not found').length, owed: open.length, older_waiting: of('not checked', every).length - open.length, ignored,
    sessions: [...new Set(open.map((l) => l.session))].map((session) => ({ session, lines: open.filter((l) => l.session === session).map(plain) })),
    // The whole history, whatever --since says: a line that was turned round must not age out of sight.
    disputed: every.filter((l) => l.reading.disputed).map((l) => ({ ...plain(l), reading: l.reading.clause })),
    cannot: of('cannot be checked').map((l) => ({ ...plain(l), reason: l.session ? `${l.reading.tries} visits, the last on ${l.reading.tried_on}, could not read the session` : NOT_CHECKABLE[l.why] })),
  }
}

const n = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

export function renderOwed(o) {
  const out = [
    `${n(o.lines, 'ruling line')} on ${n(o.commits, 'commit')}${o.since ? ` since ${o.since}` : ''}, with a repeated line counted once. ${o.named} of them came from a named cloud session.`,
    `Matched: ${o.matched}. Not found: ${o.not_found}. Waiting to be checked: ${o.owed}. Cannot be checked from the cloud: ${o.cannot.length}.`,
  ]
  if (o.older_waiting) out.push(`Older than ${o.since} and also waiting: ${o.older_waiting}. Run this again without --since to list them.`)
  if (o.ignored) out.push(`${n(o.ignored, 'row')} in the record ${o.ignored === 1 ? 'says' : 'say'} something else about a line than git does, and ${o.ignored === 1 ? 'counts' : 'count'} for nothing.`)
  const show = (l) => out.push(`  ${l.id}  commit ${l.commit.slice(0, 12)} at ${l.committed}`, `    Ruling (Krish, ${l.dated}): ${l.words}`)
  if (o.sessions.length) out.push('', `Open ${o.sessions.length === 1 ? 'this session' : `these ${o.sessions.length} sessions`} and no other:`)
  for (const s of o.sessions) {
    out.push('', s.session)
    for (const l of s.lines) { show(l); if (l.tries) out.push(`    Tried before and still waiting: ${n(l.tries, 'visit')}, the last on ${l.tried_on}, could not read it.`) }
  }
  if (o.disputed.length) out.push('', 'The readings of these lines disagree, so a person should read the session:')
  for (const l of o.disputed) { show(l); out.push(`    ${l.reading[0].toUpperCase()}${l.reading.slice(1)}.`) }
  if (o.cannot.length) out.push('', 'These lines cannot be checked from the cloud, and none of them counts as checked:')
  for (const l of o.cannot) { show(l); out.push(`    Why: ${l.reason}.`) }
  return out.join('\n') + '\n'
}

// what may be recorded
/**
 * The findings file turned into rows, or every reason to refuse it. An unlisted
 * field is refused whatever it is called, so the format has no place for his
 * words. The commit and the session that wrote the line come from git and never
 * from the file. `running` is the id the platform gives the session that runs
 * this, and without one nothing says who is checking, so nothing is recorded.
 */
export function rowsFrom(input, byId, { now = new Date(), running = null } = {}) {
  if (!isObject(input) || input.schema_version !== 1 || !Array.isArray(input.findings)) return { rows: [], problems: ['The file must be one object with schema_version 1 and a list called findings.'] }
  const problems = []
  if (extra(input, FIELDS.file)) problems.push(`The file holds a field outside the format, and the format has no place for his words. The only fields are ${FIELDS.file.join(', ')}.`)
  if (!SESSION.test(input.checked_by || '')) problems.push('The file needs checked_by, the id of the session that did the checking, such as session_0123456789.')
  if (!running) problems.push('The platform gives this session no id, so nothing shows who did the checking. Record a reading only from the cloud session that made it.')
  else if (SESSION.test(input.checked_by || '') && running.replace(/^[a-z]+_/, '') !== input.checked_by.replace(/^session_/, '')) problems.push('checked_by is not the session that is running this. Each session records only what it read itself.')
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
    if (writersBy(line, now.toISOString().slice(0, 10)).has(input.checked_by)) say('was checked by a session that wrote the line, and no session marks its own work.')
    return { id: line.id, commit: line.commit, written_by: line.session, checked_by: input.checked_by, his_turn_at: f.at ?? null, how: f.how ?? null, verdict: f.verdict, checked_on: now.toISOString().slice(0, 10) }
  })
  return { rows: problems.length ? [] : rows, problems }
}

/**
 * Whether a change treats the file as a record. Rows are only added, and a
 * change that adds one carries nothing else, so no change can bring both a
 * ruling line and the row that vouches for it. `history` is main without the
 * change: each added row is held against it. `authors` is every session named
 * on the change's own commits, and the one that checked is the only one there.
 */
export function changeProblems({ before, after, files, history = new Map(), authors = [] }) {
  if (!String(after ?? '').startsWith(before || '')) return [`${ATTESTATIONS} lost or changed a row. Rows are only ever added at the end.`]
  let rows
  try { rows = parseRows(after) } catch (e) { return [e.message] }
  const known = parseRows(before).length
  const added = rows.slice(known)
  if (!added.length) return []
  const others = files.filter((f) => f !== ATTESTATIONS)
  const problems = others.length ? [`This change adds rows to ${ATTESTATIONS} and also changes ${n(others.length, 'other file')}. A change that adds rows carries nothing else.`] : []
  added.forEach((row, i) => {
    const fault = rowFault(row, history)
    if (fault) problems.push(`Row ${known + i + 1} of ${ATTESTATIONS} ${fault}`)
    if (authors.length !== 1 || authors[0] !== row.checked_by) problems.push(`Row ${known + i + 1} of ${ATTESTATIONS} was not added by the session it says did the checking. The commits that add it must name that session, and no other, in their Claude-Session line.`)
  })
  return problems
}
