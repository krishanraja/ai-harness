/**
 * What the weekly learner has already asked for, and what became of it.
 *
 * Between 2 November and 21 December the learner opened the same change
 * request four times (#205, #339, #365, #402). Nothing it read said that the
 * earlier ones had been closed: the log of change requests held only a branch
 * name made from the date, and closing one promised that a later request could
 * return "only with materially new evidence" with no code behind the promise.
 *
 * A request is remembered by its meaning, which is its candidate id and never
 * its branch, date or title. A request that is still open, or that was closed
 * or expired without merging, holds its meaning shut. A request the judge
 * failed is one of these two: open and unmergeable, then closed. Merging it is
 * the only outcome that clears the memory, because then the answer was yes.
 *
 * An id alone is a weak memory for a request that rests on evidence: the brief
 * reads one week at a time, so the same pattern has other rows, and so another
 * id, a week later. Each request therefore also records which records it
 * rested on and how large the condition was. scripts/propose.mjs and
 * scripts/process-review.mjs compare today with that.
 *
 * Everything here is pure: rows in, a history out.
 */

// Another week of the same condition is the evidence already refused. Twice
// the measurement is a different fact, and worth one more question.
export const REOPEN_AT = 2

const RANK = { opened: 0, closed: 1, expired: 1, merged: 2 }

/** What a record may be called in a request's body and in the log. Nothing else is copied from one to the other. */
export const EVIDENCE_KEY = /^[A-Za-z0-9][A-Za-z0-9._:/#-]{0,179}$/

/** The body lines that say what a request rested on. scripts/open-changes.mjs writes them and requestOf reads them. */
export function requestLines({ evidence = [], measured = null } = {}) {
  return [
    ...(evidence.length ? [`Evidence ids: ${evidence.map((k) => `\`${k}\``).join(', ')}`] : []),
    ...(Number.isFinite(measured) ? [`Measurement: ${measured}`] : []),
  ]
}

/** What a change request answered, what it rested on and how large that was. Only what the body states is returned. */
export function requestOf(body) {
  const text = String(body || '')
  const candidate = text.match(/^- Candidate: `([a-z][a-z0-9-]*:[a-z0-9-]+)`/m)?.[1]
  if (!candidate) return {}
  const evidence = [...(text.match(/^- Evidence ids: (.+)$/m)?.[1] || '').matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((k) => EVIDENCE_KEY.test(k)).slice(0, 500)
  const measured = text.match(/^- Measurement: (\d{1,12})$/m)?.[1]
  return { candidate, ...(evidence.length ? { evidence } : {}), ...(measured ? { measured: Number(measured) } : {}) }
}

/** One entry per request of one kind, oldest first: when it opened, how it stands and what it meant. */
export function changeHistory(proposals, kind = 'change') {
  const byPr = new Map()
  for (const p of proposals) {
    if (p.kind !== kind || !(p.event in RANK)) continue
    const e = byPr.get(p.pr) || { pr: p.pr, branch: p.branch, opened_at: null, event: null, at: null, candidate: null, evidence: null, measured: null }
    if (p.event === 'opened') e.opened_at = p.at
    if (!e.event || RANK[p.event] >= RANK[e.event]) { e.event = p.event; e.at = p.at }
    for (const k of ['candidate', 'evidence', 'measured']) if (p[k] !== undefined && p[k] !== null) e[k] = p[k]
    byPr.set(p.pr, e)
  }
  // A request first seen after it closed has no opening row; its end is the best date there is.
  for (const e of byPr.values()) e.opened_at = e.opened_at || e.at
  return [...byPr.values()].sort((a, b) => String(a.opened_at).localeCompare(String(b.opened_at)))
}

/** The requests that still hold one meaning shut: every one since it was last merged. */
export function holding(history, matches) {
  const same = history.filter(matches)
  const merged = same.map((e) => e.event).lastIndexOf('merged')
  return same.slice(merged + 1)
}
