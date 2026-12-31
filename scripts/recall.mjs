#!/usr/bin/env node
/**
 * Search what Krish has already ruled, corrected, preferred or decided.
 *
 * Ask it before asking him: a question he has answered once is on record here.
 * It reads this public repository's own files, ranks them by the words they
 * share with the question, and writes nothing. A result is evidence with a
 * date. A later ruling can overturn it, and the rules themselves live in
 * contract/ and skills/.
 *
 *   node scripts/recall.mjs "may an engine send email without asking"
 *   node scripts/recall.mjs --repo control-center --since 2026-12-01 --class ruling --limit 5 --json "approval"
 *   node scripts/recall.mjs --also "discount coupon promo" "do codes work at checkout"
 *   node scripts/recall.mjs --score      the hand-labelled test set, and the present detector beside it
 *
 * The guide is docs/harness/recall.md.
 */

import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CLASSES, NOTE, buildIndex, byOverlap, bySearch, chance, loadDocuments, repoNamed, scoreCases, scoreQuestions, search } from './lib/recall.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const FLAGS = { '--repo': 'repo', '--since': 'since', '--class': 'klass', '--limit': 'limit', '--also': 'also' }

/** Command-line words as options. A mistake is an error, never a quietly wider search. */
export function parseArgs(argv) {
  const options = { json: false, score: false, limit: 10 }
  const query = []
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--json' || a === '--score') options[a.slice(2)] = true
    else if (a in FLAGS) {
      if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) throw new Error(`${a} needs a value.`)
      options[FLAGS[a]] = argv[++i]
    } else if (a.startsWith('--')) throw new Error(`${a} is not an option of this search.`)
    else query.push(a)
  }
  options.query = query.join(' ').trim()
  options.limit = Number(options.limit)
  if (!Number.isInteger(options.limit) || options.limit < 1 || options.limit > 100) throw new Error('--limit is a whole number from 1 to 100.')
  if (options.since && (!/^\d{4}-\d{2}-\d{2}$/.test(options.since) || Number.isNaN(Date.parse(options.since)))) throw new Error('--since is a date such as 2026-12-01.')
  if (options.klass && !CLASSES.includes(options.klass)) throw new Error(`--class is one of ${CLASSES.join(', ')}.`)
  if (!options.score && !options.query) throw new Error('Say what to look for, for example: node scripts/recall.mjs "approval before sending email".')
  return options
}

/** `outside` is how many records match once the filters are taken away, or null when none were set. */
export function renderText(query, results, outside = null) {
  const out = [NOTE]
  if (!results.length && outside) out.push('', `Nothing matches "${query}" within these filters. Without them, ${outside} record${outside === 1 ? ' shares' : 's share'} a word with it, so search again with fewer filters before you decide that he never said it.`)
  else if (!results.length) out.push('', `Nothing on record shares a word with "${query}". That does not prove that he never said it.`)
  for (const [i, r] of results.entries()) {
    const who = [r.committed_by && `committed by ${r.committed_by}`, r.reported_by && `reported by ${r.reported_by}`].filter(Boolean).join(', ')
    out.push('', `${i + 1}. ${r.dated}, ${r.class}, ${r.repo || 'no repository recorded'}${r.also_in.length ? ` (also in ${r.also_in.join(', ')})` : ''}, record ${r.id}`)
    out.push(`   ${r.text}`)
    out.push(`   Provenance: ${r.provenance}${who ? `; ${who}` : ''}.${r.url ? ` Source: ${r.url}` : ' No source link was recorded.'}`)
  }
  return out.join('\n') + '\n'
}

const line = (name, s) => `${name}: ${s.hits} of ${s.cases} (${((100 * s.hits) / s.cases).toFixed(1)}%)`

export function renderScore(methods) {
  const out = ['Share of labelled cases where an earlier correction on the same theme was found:']
  for (const [name, s, luck] of methods) {
    out.push('', line(name, s) + (luck === undefined ? '' : `. Ten picked at random would find ${(100 * luck).toFixed(1)}%`))
    for (const [theme, t] of Object.entries(s.themes)) out.push(`  ${line(theme, t)}`)
  }
  return out.join('\n') + '\n'
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  let options
  try { options = parseArgs(process.argv.slice(2)) } catch (e) { console.error(e.message); process.exit(2) }
  const docs = loadDocuments(HARNESS)
  if (options.score) {
    const cases = readFileSync(join(HARNESS, 'evals/recall-cases.jsonl'), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
    process.stdout.write(renderScore([
      ['This search, first 10 results, every kind of record', scoreCases(docs, cases, bySearch()), chance(docs, cases)],
      ['This search, first 10 results, corrections only', scoreCases(docs, cases, bySearch({ klass: 'correction' })), chance(docs, cases, { klass: 'correction' })],
      ['Word overlap at 0.5, as the North Star count uses it', scoreCases(docs, cases, byOverlap(0.5))],
      ['Word overlap at 0.35, as the weekly brief uses it', scoreCases(docs, cases, byOverlap(0.35))],
    ]))
    const questions = readFileSync(join(HARNESS, 'evals/recall-questions.jsonl'), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
    process.stdout.write('\nShare of plain questions that find the ruling that answers them, first 8 results:\n')
    for (const [name, also] of [['The question alone', false], ['With the other words the asker offers', true]]) {
      const s = scoreQuestions(docs, questions, { also, until: '2026-12-29' })
      process.stdout.write(`\n${line(name, s)}\n${Object.entries(s.sets).map(([k, v]) => `  ${line(k, v)}\n`).join('')}`)
    }
  } else {
    const { query, json, ...filters } = options
    if (filters.repo) {
      const repo = repoNamed(docs, filters.repo)
      if (!repo) { console.error(`No record here names the repository "${filters.repo}". Check the name, or search without --repo.`); process.exit(2) }
      filters.repo = repo
    }
    const index = buildIndex(docs)
    const results = search(index, query, filters)
    const outside = !results.length && (filters.repo || filters.since || filters.klass) ? search(index, query, { limit: Infinity }).length : null
    process.stdout.write(json ? JSON.stringify({ note: NOTE, query, results, ...(outside === null ? {} : { matches_without_filters: outside }) }, null, 2) + '\n' : renderText(query, results, outside))
  }
}
