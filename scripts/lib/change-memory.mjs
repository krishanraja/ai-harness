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
 * Everything here is pure: rows in, a history out.
 */

const RANK = { opened: 0, closed: 1, expired: 1, merged: 2 }

/** The candidate a change request answered, from the line scripts/open-changes.mjs writes in its body. */
export function candidateOf(body) {
  return String(body || '').match(/^- Candidate: `([a-z][a-z0-9-]*:[a-z0-9-]+)`/m)?.[1] || null
}

/** One entry per change request, oldest first: when it opened, how it stands and what it meant. */
export function changeHistory(proposals) {
  const byPr = new Map()
  for (const p of proposals) {
    if (p.kind !== 'change' || !(p.event in RANK)) continue
    const e = byPr.get(p.pr) || { pr: p.pr, branch: p.branch, opened_at: null, event: null, at: null, candidate: null }
    if (p.event === 'opened') e.opened_at = p.at
    if (!e.event || RANK[p.event] >= RANK[e.event]) { e.event = p.event; e.at = p.at }
    if (p.candidate) e.candidate = p.candidate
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

/**
 * Candidate ids the brief must not offer again. An id is a type and a
 * fingerprint of its evidence (buildCandidates in scripts/propose.mjs), so new
 * evidence gives a new id and is offered.
 */
export function heldCandidates(proposals) {
  const history = changeHistory(proposals)
  const ids = new Set(history.map((e) => e.candidate).filter(Boolean))
  return new Set([...ids].filter((id) => holding(history, (e) => e.candidate === id).length))
}
