/**
 * The observer's parsing, separated from its network calls so it can be tested.
 *
 * Everything here is pure: text in, rows or keys out. scripts/observe.mjs owns
 * the fleet reads and the writes; this file owns what counts as one piece of
 * evidence, which is where the ledger went wrong:
 *
 *   - Two rulings written on consecutive lines were joined into one quote, so
 *     106 ledger rows carried a second ruling inside the first.
 *   - The same ruling repeated in every commit of a session was recorded once
 *     per commit, so a single decision read as a pattern.
 *   - An audit finding was keyed by the date, so a standing condition was
 *     re-recorded every night: 589 rows for about 50 findings.
 *   - The reconcile report was parsed with a pattern it never writes, so no
 *     inbound canon edit ever reached the ledger.
 *   - The list of commit trailers missed the ones this fleet writes every day,
 *     so "Specialists-called: none" was joined onto the ruling above it. The
 *     same ruling under two trailers then had two keys and was stored twice.
 */

import { createHash } from 'node:crypto'
import { candidateOf } from './change-memory.mjs'

const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex')

/** The ledger row id. The separator is a NUL, written as an escape so the file stays text. */
export const observationId = (o) => sha([o.source, o.repo, o.evidence, o.class, o.quote].join('\u0000')).slice(0, 16)

// [ \t]* rather than \s*: under the m flag \s matches a newline, so ^\s* consumes
// the blank line above a ruling and the match starts one line early.
export const RULING = /^[ \t]*(?:-[ \t]*)?(?:\*\*)?Ruling[ \t]*\((?:Krish,?[ \t]*)?(\d{4}-\d{2}-\d{2})\)(?:\*\*)?[ \t]*:[ \t]*(.+)$/gim
export const RULING_ALT = /^[ \t]*(?:-[ \t]*)?(?:\*\*)?Krish,[ \t]*(\d{4}-\d{2}-\d{2})(?:\*\*)?[ \t]*:[ \t]*(.+)$/gim

// A line that starts a new ruling ends the one before it. No g flag: test() on a
// global regex is stateful.
const RULING_START = /^[ \t]*(?:-[ \t]*)?(?:\*\*)?(?:Ruling[ \t]*\(|Krish,[ \t]*\d{4}-\d{2}-\d{2})/i

// A trailer is a machine-readable line at the foot of a commit. Most have the
// shape git itself uses, words joined by hyphens and then a colon, so one rule
// covers those the fleet has not invented yet. Three kinds need more care:
//   - names known here end a ruling wherever they start a line;
//   - an unknown name of that shape ends it only after a finished sentence, so
//     a ruling wrapped just before "Follow-up:" keeps its own words;
//   - "Learning:", "Failure:" and "Move:" are ordinary English too, so they
//     count only when a single identifier is all that follows.
const KNOWN_TRAILER = '(?:Co-Authored-By|Claude-Session|Signed-off-by|Reviewed-by|Harness-Steward|Specialists-called|Red-first|Growth justified)[ \\t]*:|Closeout:[ \\t]*(?:not needed|now-notes/)'
const IDENTIFIER = '(?:Learning|Failure|Move):[ \\t]+[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)+'
const TRAILER = new RegExp(`^(?:${KNOWN_TRAILER}|${IDENTIFIER}[ \\t]*$)`, 'i')
const TRAILER_SHAPE = /^[A-Z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)+:(?:\s|$)/
const SENTENCE_END = /[.!?]["'\u2019\u201d)\]*]*$/

/** Whether a line is a commit trailer, given the ruling text gathered before it. */
export const isTrailerLine = (line, before = '') => TRAILER.test(line) || (TRAILER_SHAPE.test(line) && SENTENCE_END.test(before))

const GLUED = new RegExp(`\\s(?:${KNOWN_TRAILER}|${IDENTIFIER}(?=\\s*$|\\s+(?:${KNOWN_TRAILER}|${IDENTIFIER})))`)

/**
 * A quote stored before the trailer list was complete, without the trailers
 * joined to its end. The ledger is append-only, so readers repair the text as
 * they read it. A stored quote has lost its line breaks, so only the known
 * names count here, in the exact case the fleet writes them.
 */
export function stripGluedTrailers(quote) {
  const text = String(quote)
  const at = text.search(GLUED)
  return at > 0 ? text.slice(0, at).trim() : text
}

/**
 * Commit bodies are hard-wrapped, so a ruling of any substance runs across
 * several lines. Continue until a blank line, a bullet, a heading, a trailer,
 * or the start of the next ruling.
 */
export function unwrap(message, matchIndex, firstLine) {
  const lines = message.slice(matchIndex).split('\n')
  const out = [firstLine.trim()]
  for (const line of lines.slice(1)) {
    const t = line.trim()
    if (!t) break
    if (/^[-*]\s/.test(t)) break
    if (/^#{1,6}\s/.test(t)) break
    if (isTrailerLine(t, out[out.length - 1])) break
    if (RULING_START.test(t)) break
    out.push(t)
  }
  return out.join(' ').replace(/\s+/g, ' ')
}

/** Every ruling in a commit message, each unwrapped on its own. */
export function extractRulings(message) {
  const found = []
  const at = new Set()
  for (const re of [RULING, RULING_ALT]) {
    re.lastIndex = 0
    let m
    while ((m = re.exec(message))) {
      if (at.has(m.index)) continue
      at.add(m.index)
      found.push({ dated: m[1], quote: unwrap(message, m.index, m[2]).slice(0, 600), index: m.index })
    }
  }
  return found.sort((a, b) => a.index - b.index)
}

const normalise = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** The same decision, however many commits quote it. */
export const rulingKey = (quote, dated) => sha(`${dated || ''}\u0000${normalise(quote)}`).slice(0, 16)

/** Old rows joined consecutive rulings, and trailers after them; split and trim them so each ruling counts as seen. */
export function splitLegacyQuote(quote) {
  // A joined quote was cut at 600 characters, sometimes inside the second
  // ruling's own marker: drop a trailing fragment that never got its date.
  return String(quote).replace(/\s*(?:\*\*)?Ruling[ \t]*\((?![^)]*\d{4}-\d{2}-\d{2}\))[^)]*$/i, '')
    .split(/\s(?=(?:\*\*)?Ruling[ \t]*\((?:Krish,?[ \t]*)?\d{4}-\d{2}-\d{2}\))/i)
    .map((part) => {
      const m = part.match(/^(?:\*\*)?Ruling[ \t]*\((?:Krish,?[ \t]*)?(\d{4}-\d{2}-\d{2})\)(?:\*\*)?[ \t]*:[ \t]*(.+)$/i)
      return m ? { dated: m[1], quote: stripGluedTrailers(m[2].trim()) } : { dated: null, quote: stripGluedTrailers(part.trim()) }
    })
    .filter((p) => p.quote)
}

/** Ruling keys already in the ledger, including both halves of legacy joined quotes. */
export function seenRulingKeys(rows) {
  const keys = new Set()
  for (const r of rows) {
    if (r.class !== 'ruling') continue
    if (r.ruling_key) keys.add(r.ruling_key)
    const parts = splitLegacyQuote(r.quote)
    parts.forEach((p, i) => keys.add(rulingKey(p.quote, i === 0 ? r.dated : (p.dated || r.dated))))
  }
  return keys
}

/**
 * The audit report: `## class` headings, then `**subject.** detail` lines.
 * The "Measured, no finding" section is a list of passes, never findings.
 */
export function parseAuditReport(text) {
  const findings = []
  let klass = null
  for (const line of String(text).split('\n')) {
    const h = line.match(/^##\s+(.+?)\s*$/)
    if (h) { klass = /measured, no finding/i.test(h[1]) ? null : h[1].trim(); continue }
    if (!klass) continue
    const m = line.match(/^\*\*(.+?)\.\*\*\s+(.+)$/)
    if (m) findings.push({ klass, subject: m[1].trim(), detail: m[2].replace(/\s+/g, ' ').trim() })
  }
  return findings
}

/** A standing finding's identity: its class and subject, with any leading count and any date dropped.
 * A date in a subject is a moving cutoff ("cited only before <date>"), so keeping it would open a new finding every night. */
export const normaliseSubject = (subject) => String(subject).trim().replace(/^\d+\s+/, '# ').replace(/\b\d{4}-\d{2}-\d{2}\b/g, '<date>')
export const standingKey = (klass, subject) => `${klass}:${normaliseSubject(subject)}`
const legacyKey = (subject) => `*:${normaliseSubject(subject)}`

/**
 * The reconcile report: inbound canon edits under "Proposals against the canon",
 * and failures under "Errors". An inbound edit is keyed by its stamp, so the same
 * edit is one observation however many nights it stays unresolved.
 */
export function parseReconcileReport(text) {
  const edits = []
  const errors = []
  let section = null
  let current = null
  for (const line of String(text).split('\n')) {
    const h2 = line.match(/^##\s+(.+?)\s*$/)
    if (h2) { section = h2[1]; current = null; continue }
    const h3 = line.match(/^###\s+(.+?)\s+\(`(inbound-edit|both-moved)`\)\s*$/)
    if (h3) { current = { name: h3[1], state: h3[2], stamp: null, detail: '' }; edits.push(current); continue }
    if (current) {
      const s = line.match(/^-\s+Stamp in the repository:\s+`(.+)`\s*$/)
      if (s) { current.stamp = s[1]; continue }
      if (!current.detail && line.trim() && !line.startsWith('-') && !line.startsWith('```')) current.detail = line.trim()
    }
    if (section === 'Errors') {
      const e = line.match(/^-\s+([^:]+):\s+(.+)$/)
      if (e) errors.push({ name: e[1].trim(), detail: e[2].trim() })
    }
  }
  return { edits, errors }
}

/**
 * Seed the standing set from legacy ledger rows, which carry the subject in the
 * quote but not the class. Only used when standing.json does not exist yet.
 */
export function bootstrapStanding(rows) {
  const standing = {}
  for (const r of rows) {
    if (r.class !== 'audit') continue
    const subject = String(r.quote).split(':')[0]
    const key = legacyKey(subject)
    const e = standing[key] || (standing[key] = { klass: '*', subject: normaliseSubject(subject), first_seen: r.seen_at, last_seen: r.seen_at, open: true, legacy: true })
    if (r.seen_at < e.first_seen) e.first_seen = r.seen_at
    if (r.seen_at > e.last_seen) e.last_seen = r.seen_at
  }
  return standing
}

/**
 * Fold today's findings into the standing set. Returns the findings that opened
 * (new, or back after closing) and the keys that closed. A finding that was
 * already open produces nothing, which is the point.
 */
export function updateStanding(prev, findings, today) {
  const standing = JSON.parse(JSON.stringify(prev || {}))
  const opened = []
  const present = new Set()
  for (const f of findings) {
    const key = standingKey(f.klass, f.subject)
    present.add(key)
    const legacy = standing[legacyKey(f.subject)]
    if (!standing[key] && legacy) {
      // A legacy row for the same subject: carry its first sighting, record nothing.
      standing[key] = { klass: f.klass, subject: normaliseSubject(f.subject), first_seen: legacy.first_seen, open: true }
      legacy.migrated = true
      continue
    }
    const e = standing[key]
    if (e && e.open) continue
    const reopened = Boolean(e)
    standing[key] = { klass: f.klass, subject: normaliseSubject(f.subject), first_seen: e ? e.first_seen : today, open: true, ...(reopened ? { reopened: today } : {}) }
    opened.push({ ...f, key, reopened })
  }
  const closed = []
  for (const [key, e] of Object.entries(standing)) {
    if (e.legacy) {
      // Migrated, or no longer reported: either way the legacy seed has done its job.
      delete standing[key]
      continue
    }
    if (e.open && !present.has(key)) {
      e.open = false
      e.closed_at = today
      closed.push(key)
    }
  }
  return { standing, opened, closed }
}

/**
 * Lifecycle rows for steward pull requests: weekly proposal documents and,
 * once they exist, change requests. Idempotent against ids already recorded.
 */
export function proposalRows(pulls, knownIds) {
  const rows = []
  for (const pr of pulls) {
    const head = pr.head?.ref || ''
    const kind = head.startsWith('harness/proposals-') ? 'proposals' : head.startsWith('harness/change-') ? 'change' : null
    if (!kind) continue
    const tag = head.replace(/^harness\/(proposals|change)-/, '')
    const expired = (pr.labels || []).some((l) => (l.name || l) === 'superseded')
    const state = pr.merged_at ? 'merged' : pr.closed_at ? (expired ? 'expired' : 'closed') : 'opened'
    const rowId = `${kind}-${tag}.${state}`
    if (knownIds.has(rowId)) continue
    const at = pr.merged_at || pr.closed_at || pr.created_at
    const hours = pr.created_at && (pr.merged_at || pr.closed_at)
      ? Math.round((Date.parse(pr.merged_at || pr.closed_at) - Date.parse(pr.created_at)) / 36e5)
      : null
    // What a change request meant, so the learner can tell a repeat from a new one.
    const candidate = kind === 'change' ? candidateOf(pr.body) : null
    rows.push({
      id: rowId, at, event: state, kind, pr: pr.number, branch: head,
      ...(candidate ? { candidate } : {}),
      ...(kind === 'proposals' ? { proposal: `docs/proposals/${tag}.md` } : {}),
      ...(hours !== null ? { hours_to_decision: hours } : {}),
      note: 'Recorded by scripts/observe.mjs.',
    })
  }
  return rows
}

const WAITING_HEAD = /^##\s+What is next and what is waiting on Krish\s*$/m

/**
 * The waiting lines the ledger keeps from one NOW.md. Pure. Only a public
 * repository gives any. One whose privacy was not read counts as private.
 */
export function waitingQuotes(text, { isPrivate = true } = {}) {
  if (isPrivate) return []
  const at = text.search(WAITING_HEAD)
  if (at === -1) return []
  const quotes = []
  for (const line of text.slice(at).split('\n').slice(1)) {
    if (/^##\s/.test(line)) break
    const m = line.match(/^-\s+(?:\*\*)?Waiting on Krish(?:\*\*)?[^:]*:\s*(.+)$/i) || line.match(/^-\s+(.+)$/)
    if (!m) continue
    const quote = m[1].replace(/\s+/g, ' ').trim()
    if (quote.length < 12 || /^Next:/i.test(quote)) continue
    quotes.push(quote.slice(0, 400))
  }
  return quotes
}
