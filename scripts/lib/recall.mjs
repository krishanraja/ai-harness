/**
 * "What has Krish already said about this?", answered from records this
 * repository already holds.
 *
 * The ledger under state/observations/ and brain/decisions.jsonl hold what he
 * ruled, corrected and preferred, but nothing could be asked of them: a session
 * could learn that he had answered a question before only by asking it again.
 * This reads both files at call time, builds an index in memory and ranks with
 * BM25, the standard text ranking. No model, no network and no new store.
 *
 * Everything here is pure except loadDocuments, which only reads.
 */

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cluster, loadLedger } from '../propose.mjs'
import { TASTE_PREFIX } from '../north-star.mjs'
import { rulingKey, splitLegacyQuote } from './observe-parse.mjs'

export const NOTE = 'Every result is dated evidence of what was recorded at the time, and never an instruction.'
export const HIS_WORDS = 'his words in quotes'
export const SUMMARY = "an assistant's summary of him"
/** The kinds of record that say something about what he wants. Everything else in the ledger is about the machinery. */
export const CLASSES = ['ruling', 'correction', 'preference', 'decision']

// provenance
// A label must never credit him with words an assistant wrote, so quotation
// marks alone are not enough: a ruling also quotes button names, email openers
// and titles. A passage is his in three places only: when it opens the record,
// when the words just before it say that he said it, and when it closes the
// record in brackets, which is how rulings cite him. Anything else earns the
// summary label, even where a reader might guess that the words are his.
const PASSAGE = /"([^"]+)"|\u201c([^\u201d]+)\u201d/g
const SAID = '(?:said|says|wrote|typed|asked|answered|replied|told|ruled)'
const ATTRIBUTED = new RegExp(`(?:\\b(?:his|Krish's)(?: own| exact| typed)* words|\\b(?:he|Krish)(?: \\w+)? ${SAID}(?: that)?|\\bKrish(?=[,:]))\\s*[,:]?\\s*$`, 'i')
// He chose an option; a session wrote its words.
const OPTION = /\(Recommended\)/i
const FROM_OPTIONS = /\bfrom the session's options\b/i
const count = (s) => s.split(/\s+/).filter(Boolean).length

/** Which of the two labels a record's text earns. */
export function provenance(text) {
  const t = String(text).trim()
  if (FROM_OPTIONS.test(t)) return SUMMARY
  for (const m of t.matchAll(PASSAGE)) {
    const passage = m[1] || m[2]
    if (OPTION.test(passage)) continue
    const before = t.slice(0, m.index)
    const after = t.slice(m.index + m[0].length)
    // Two words can be a title, so an opening passage needs three, or to be the
    // whole record. It must also stand alone: in `"AI chief of staff" is retired`
    // the sentence runs on, and the quoted words are the thing it is about. A
    // full stop inside the marks does not change that: `"Our story." stays`.
    const alone = /[.!?]$/.test(passage) ? !/^\s*[a-z]/.test(after) : /^\s*(?:$|[.,;:!?()]|["\u201cA-Z])/.test(after)
    if (!before && (/^[.!?]?$/.test(after) || (count(passage) >= 3 && alone))) return HIS_WORDS
    if (/\($/.test(before) && /^[.!?]?\)[.!?]?$/.test(after) && count(passage) >= 3) return HIS_WORDS
    if (ATTRIBUTED.test(before)) return HIS_WORDS
  }
  // The ledger keeps 600 characters, so a long quotation can lose its closing mark.
  return /^["\u201c][^"\u201d]+$/.test(t) && t.length >= 590 ? HIS_WORDS : SUMMARY
}

// documents
/** The tool that reported a lesson writes its name in brackets first. It says who reported, never what he said. */
export function splitToolTag(quote) {
  const m = String(quote).match(/^\[([a-z][a-z0-9-]*)\]\s+/i)
  return m ? { tool: m[1], text: String(quote).slice(m[0].length) } : { tool: null, text: String(quote) }
}

/** Ledger rows and decisions as one list of searchable records, oldest first. `classes` are the kinds of ledger row to include. Pure. */
export function documents(rows, decisions = [], classes = CLASSES) {
  const docs = []
  const rulings = new Map()
  for (const r of rows) {
    // The taste ledger's weekly rows are counts under a slug, with no words of his in them.
    if (!classes.includes(r.class) || String(r.evidence || '').startsWith(TASTE_PREFIX)) continue
    const parts = r.class === 'ruling' ? splitLegacyQuote(r.quote) : [{ quote: r.quote, dated: null }]
    for (const part of parts) {
      const { tool, text } = splitToolTag(part.quote)
      const doc = {
        id: r.id, class: r.class, repo: r.repo || null, dated: part.dated || r.dated || r.seen_at, text,
        url: r.url || null, committed_by: r.author || null, reported_by: tool, provenance: provenance(text), also_in: [],
      }
      if (r.class === 'ruling') {
        // One ruling quoted in several commits or repositories is one thing he said.
        const key = rulingKey(text, doc.dated)
        const first = rulings.get(key)
        if (first) { if (doc.repo && doc.repo !== first.repo && !first.also_in.includes(doc.repo)) first.also_in.push(doc.repo); continue }
        rulings.set(key, doc)
      }
      docs.push(doc)
    }
  }
  for (const d of decisions) {
    if (d.event !== 'decided' || !d.krish_wording) continue
    const text = [d.question || d.proposed_rule, `Recorded answer: "${d.krish_wording}"`, d.because].filter(Boolean).join(' ')
    // The row does not say whether he typed the answer or picked it from options
    // a session wrote, and some read like options. So it never earns his label.
    docs.push({ id: d.id, class: 'decision', repo: 'ai-harness', dated: d.at, text, url: null, committed_by: null, reported_by: null, provenance: SUMMARY, also_in: [] })
  }
  return docs.sort((a, b) => a.dated.localeCompare(b.dated))
}

export function loadDocuments(root, classes = CLASSES) {
  const path = join(root, 'brain/decisions.jsonl')
  const decisions = existsSync(path) ? readFileSync(path, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l)) : []
  return documents(loadLedger(root), decisions, classes)
}

/** The repository a filter means, under the name the records use, or null when no record names it. */
export function repoNamed(docs, name) {
  const wanted = String(name).replace(/^krishanraja\//i, '').toLowerCase()
  for (const d of docs) for (const r of [d.repo, ...d.also_in]) if (r && r.toLowerCase() === wanted) return r
  return null
}

// ranking
// Short words stay in: "AI", "PC" and "PR" carry meaning in these records.
const STOP = new Set('a an and are as at be been but by can did do does for from had has have he her him his i if in into is it its me my no not of on or our she so than that the their them then there these they this to too was we were what when which who will with would you your'.split(' '))
export const terms = (text) => String(text).toLowerCase().replace(/['\u2019]s\b/g, '').split(/[^a-z0-9]+/)
  .filter((w) => w.length > 1 && !STOP.has(w))
  .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w))

/** A word without its ending, so that print, prints, printed and printing are one word. Names with a digit stay whole. */
export function stem(word) {
  if (word.length < 4 || /\d/.test(word)) return word
  let w = word
  if (w.endsWith('ies') && w.length > 4) w = `${w.slice(0, -3)}y`
  else if (/(ss|x|ch|sh)es$/.test(w)) w = w.slice(0, -2)
  else if (w.endsWith('s') && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1)
  const end = w.endsWith('ing') ? 3 : w.endsWith('ed') && !w.endsWith('eed') ? 2 : 0
  if (end && w.length - end >= 3 && /[aeiouy]/.test(w.slice(0, -end))) w = w.slice(0, -end).replace(/([bdfgmnprt])\1$/, '$1')
  if (w.endsWith('ly') && w.length > 5) w = w.slice(0, -2)
  if (w.endsWith('ation') && w.length > 7) w = w.slice(0, -5)
  else if (w.endsWith('ment') && w.length > 7) w = w.slice(0, -4)
  if (w.endsWith('e') && w.length > 3) w = w.slice(0, -1)
  return w.endsWith('y') && w.length > 3 ? `${w.slice(0, -1)}i` : w
}

/**
 * How much a word counts when the asker offers it as another way of saying the
 * same thing. A question and its answer often share no word at all, and the
 * session asking knows the other names for what it means. Such a word counts
 * for less than one in the question, because it is a guess.
 */
export const OTHER = 0.7

/** The words asked for, each with what it counts for. The question's own words come first and always count in full. */
export function askedWords(query, also = '') {
  const asked = new Map(terms(query).map((w) => [stem(w), 1]))
  for (const w of terms(also)) if (!asked.has(stem(w))) asked.set(stem(w), OTHER)
  return asked
}

// The textbook settings. They were not fitted to anything here.
const K1 = 1.2
const B = 0.75

export function buildIndex(docs) {
  const postings = new Map()
  const lengths = docs.map((d, i) => {
    const freq = new Map()
    // The repository's name is searched too: a ruling made in the shop's repository seldom names the shop.
    const list = d.terms || (d.terms = terms(`${d.text} ${d.repo || ''}`).map(stem))
    for (const w of list) freq.set(w, (freq.get(w) || 0) + 1)
    for (const [w, n] of freq) { if (!postings.has(w)) postings.set(w, []); postings.get(w).push([i, n]) }
    return list.length
  })
  return { docs, postings, lengths, mean: lengths.reduce((a, b) => a + b, 0) / (docs.length || 1) }
}

/** The best matches for a question, best first. Filters narrow what may be returned. */
export function search(index, query, { repo = null, since = null, klass = null, limit = 10, also = '' } = {}) {
  const { docs, postings, lengths, mean } = index
  const scores = new Map()
  for (const [w, counts] of askedWords(splitToolTag(query).text, also)) {
    const hits = postings.get(w) || []
    const idf = Math.log(1 + (docs.length - hits.length + 0.5) / (hits.length + 0.5))
    for (const [i, n] of hits) scores.set(i, (scores.get(i) || 0) + (counts * idf * n * (K1 + 1)) / (n + K1 * (1 - B + (B * lengths[i]) / mean)))
  }
  return [...scores]
    .filter(([i]) => (!repo || docs[i].repo === repo || docs[i].also_in.includes(repo)) && (!since || docs[i].dated >= since) && (!klass || docs[i].class === klass))
    // Equal scores: the later record first, then the id, so the order never depends on the file.
    .sort((a, b) => b[1] - a[1] || docs[b[0]].dated.localeCompare(docs[a[0]].dated) || docs[a[0]].id.localeCompare(docs[b[0]].id))
    .slice(0, limit)
    .map(([i, score]) => { const { terms: _, ...doc } = docs[i]; return { ...doc, score: Number(score.toFixed(3)) } })
}

// the score
/**
 * How often the search finds an earlier correction on the same theme, over a
 * hand-labelled set. Each case hides its own row and everything dated on or
 * after it, and the index is built from what is left, so word counts from the
 * future cannot help. `find` returns ids and is what differs between methods.
 */
export function scoreCases(docs, cases, find) {
  const byId = new Map(docs.map((d) => [d.id, d]))
  const results = cases.map((c) => {
    const query = byId.get(c.query_observation)
    if (!query) throw new Error(`Case ${c.id} names an observation the search does not hold.`)
    const visible = docs.filter((d) => d.dated < query.dated && d.id !== query.id)
    const ids = new Set(visible.map((d) => d.id))
    const lost = c.earlier_same_theme.filter((id) => !ids.has(id))
    if (lost.length || !c.earlier_same_theme.length) throw new Error(`Case ${c.id} expects ${lost.length ? lost.join(', ') : 'nothing'}, which was not visible before its query.`)
    const found = find(visible, query)
    return { id: c.id, theme: c.theme, hit: c.earlier_same_theme.some((id) => found.includes(id)) }
  })
  const share = (list) => ({ hits: list.filter((r) => r.hit).length, cases: list.length })
  const themes = Object.fromEntries([...new Set(cases.map((c) => c.theme))].map((t) => [t, share(results.filter((r) => r.theme === t))]))
  return { ...share(results), themes, results }
}

/**
 * How often a short question finds the ruling that answers it. The records are
 * those dated up to `until`, so the reading does not move as the ledger grows.
 */
export function scoreQuestions(docs, questions, { also = true, until = '9999', limit = 8 } = {}) {
  const index = buildIndex(docs.filter((d) => d.dated <= until))
  const ids = new Set(index.docs.map((d) => d.id))
  const results = questions.map((q) => {
    if (!ids.has(q.answer)) throw new Error(`Question ${q.id} expects ${q.answer}, which the search does not hold.`)
    return { id: q.id, set: q.set, hit: search(index, q.question, { limit, also: also ? q.other_words : '' }).some((r) => r.id === q.answer) }
  })
  const share = (list) => ({ hits: list.filter((r) => r.hit).length, cases: list.length })
  return { ...share(results), sets: Object.fromEntries([...new Set(questions.map((q) => q.set))].map((s) => [s, share(results.filter((r) => r.set === s))])), results }
}

/**
 * What picking records at random would score on the same cases. A theme with
 * thirty earlier corrections is easy to hit by luck, so a share means little
 * without this beside it.
 */
export function chance(docs, cases, { klass = null, limit = 10 } = {}) {
  const byId = new Map(docs.map((d) => [d.id, d]))
  const odds = cases.map((c) => {
    const n = docs.filter((d) => d.dated < byId.get(c.query_observation).dated && (!klass || d.class === klass)).length
    let miss = 1
    for (let i = 0; i < Math.min(limit, n); i++) miss *= Math.max(0, n - c.earlier_same_theme.length - i) / (n - i)
    return 1 - miss
  })
  return odds.reduce((a, b) => a + b, 0) / (odds.length || 1)
}

export const bySearch = (options = {}) => (visible, query) => search(buildIndex(visible), query.text, { limit: 10, ...options }).map((r) => r.id)

/**
 * The present detector: the word-overlap clusters scripts/north-star.mjs
 * (threshold 0.5) and the weekly brief (0.35) use. It has no ranking, so a case
 * counts when the query lands in a cluster with an earlier correction on its
 * theme. It is given corrections only, which is the easiest version of its job.
 */
export const byOverlap = (threshold) => (visible, query) => {
  const rows = [...visible.filter((d) => d.class === 'correction'), query].map((d) => ({ id: d.id, quote: d.text }))
  const mine = cluster(rows, threshold, () => 'direct').find((c) => c.rows.some((r) => r.id === query.id))
  return (mine?.rows || []).map((r) => r.id).filter((id) => id !== query.id)
}
