#!/usr/bin/env node
/**
 * Once a week: which public skills might answer the problems Krish's sessions recorded?
 *
 * Asked for by Krish on 27 December 2026 (docs/proposals/2026-12-27-public-skill-search.md). It counts the problems in
 * state/observations by the topics of config/skill-search.json, sends the topic's own generic words to the public
 * directory, and writes a short list of names for a session to read. No model reads anything here, nothing is
 * installed, and no text written by an outside author enters this repository: only a skill's name, its public address
 * and its number of installs, each in plain letters. Nothing of a recorded problem is sent out.
 *
 * A session that could not reach the directory leaves its words in an observation, as "Skill need: <2 to 6 plain
 * words>.". Those words are searched too.
 *
 *   node scripts/skill-search-weekly.mjs             search, and write state/skill-search/latest.json and latest.md
 *   node scripts/skill-search-weekly.mjs --plan      print what would be searched, and send nothing
 *
 * Exit 1 when no search was answered. The list of the week before then stays as it is, with its own date on it.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { installed, readReviews, search, skillKey, wordsProblem } from '../skills/tool-router/scripts/skill-search.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const HOME = 'state/skill-search'
/** The kinds of record that say something went wrong. A ruling or a decision is not a problem. */
export const PROBLEMS = new Set(['failure', 'friction', 'repeated_manual_step', 'missed_trigger', 'correction'])
const NEED = /\bSkill need: ([^.;"\n]{3,80})/g

const day = (date) => date.toISOString().slice(0, 10)

/** The recorded problems of the last `days` days. Pure. */
export function recentProblems(rows, { today, days }) {
  const from = day(new Date(Date.parse(`${today}T00:00:00Z`) - days * 86_400_000))
  const seen = new Set()
  return rows.filter((r) => PROBLEMS.has(r.class) && typeof r.quote === 'string' && r.dated > from && r.dated <= today && !seen.has(r.id) && seen.add(r.id))
}

/**
 * What to search this week: the words sessions left first, then the topics with the most recorded problems. A topic
 * with two sets of words uses one a week, in turn, so the same twelve requests do not bring the same list for ever.
 * Pure.
 */
export function plan(problems, config, { today }) {
  const needs = new Map(), refused = []
  for (const r of problems) for (const [, words] of r.quote.matchAll(NEED)) {
    const plain = words.trim() // never made lower case here: a capital letter is how a name is recognised
    if (wordsProblem(plain)) refused.push(r.id)
    else needs.set(plain, [...(needs.get(plain) ?? []), r.id])
  }
  const week = Math.floor(Date.parse(`${today}T00:00:00Z`) / (7 * 86_400_000))
  const topics = config.topics.map((t) => {
    const match = new RegExp(t.match, 'i')
    return { id: t.id, skill: t.skill, problem: t.problem, words: t.search[week % t.search.length], records: problems.filter((r) => match.test(r.quote)).map((r) => r.id) }
  }).filter((t) => t.records.length >= config.at_least).sort((a, b) => b.records.length - a.records.length || (a.id < b.id ? -1 : 1))
  return {
    searches: [
      ...[...needs].slice(0, config.needs_a_week).map(([words, records]) => ({ id: 'asked', skill: null, problem: 'A session asked for this', words, records })),
      ...topics.slice(0, config.topics_a_week),
    ],
    left: { topics: Math.max(0, topics.length - config.topics_a_week), needs: Math.max(0, needs.size - config.needs_a_week), refused },
  }
}

/** Popular skills are copied under the same name. One name gets one line, the copy installed most. Pure. */
export function oneEach(rows) {
  const best = new Map()
  for (const r of rows) if (!best.has(r.name) || (r.installs ?? 0) > (best.get(r.name).installs ?? 0)) best.set(r.name, r)
  return [...best.values()]
}

/** The list, from the searches and their answers. `before` is last week's, `reviews` what has been read. Pure. */
export function makeList({ searches, left }, answers, { today, days, problems, before = null, reviews = new Map(), resultsEach }) {
  const known = new Map((before?.searches ?? []).flatMap((s) => s.found ?? []).map((f) => [skillKey(f.source, f.name), f.first_seen]))
  return {
    _generated: 'by scripts/skill-search-weekly.mjs. Do not edit by hand.',
    schema_version: 1, made: today, days, problems,
    searches: searches.map((s, i) => {
      const { records, ...rest } = s, answer = answers[i]
      const row = { ...rest, recorded: records.length, records: records.slice(-5) }
      if (answer.error) return { ...row, not_searched: answer.error }
      const read = new Set(answer.rows.filter((r) => reviews.has(skillKey(r.source, r.name))).map((r) => r.name))
      return { ...row, already_read: read.size, found: oneEach(answer.rows.filter((r) => !read.has(r.name))).slice(0, resultsEach).map((r) => ({ ...r, first_seen: known.get(skillKey(r.source, r.name)) ?? today })) }
    }),
    left_out: { topics: left.topics, needs: left.needs, needs_refused: left.refused },
  }
}

/** The same list for a person. Pure. */
export function render(list) {
  const lines = [
    '# Public skills that might answer a recorded problem', '',
    `Made on ${list.made} by \`scripts/skill-search-weekly.mjs\`, from ${list.problems} problems that sessions recorded in the ${list.days} days before. Do not edit by hand.`, '',
    'Each name below is only a lead. Nobody has read these skills, none of them is installed, and a high number of installs says that a skill is known, not that it is good or safe. How to read one, and what may be done with it, is in `skills/tool-router/references/public-skill-search.md`.', '',
  ]
  for (const s of list.searches) {
    lines.push(`## ${s.problem}${s.id === 'asked' ? `: "${s.words}"` : ''}`, '')
    lines.push(`${s.recorded} recorded in this time${s.skill ? `. The skill that owns it here is \`${s.skill}\`` : ''}. Searched for: "${s.words}".`, '')
    if (s.not_searched) { lines.push(`Not searched this week: ${s.not_searched}.`, ''); continue }
    for (const f of s.found) lines.push(`- \`${f.source}\` \`${f.name}\`, ${installed(f.installs)}${f.first_seen === list.made ? ', new on this list' : `, on this list since ${f.first_seen}`}`)
    if (!s.found.length) lines.push('Nothing was found that has not been read already.')
    if (s.already_read) lines.push(`- Left out, because a skill of that name has been read already: ${s.already_read}. See \`reviews.jsonl\` beside this file.`)
    lines.push('')
  }
  const { topics, needs, needs_refused: refused } = list.left_out
  if (topics || needs) lines.push(`Left for another week: ${topics} topics and ${needs} requests, because one run searches a fixed number.`, '')
  if (refused.length) lines.push(`${refused.length} requests were not searched, because their words were not 2 to 6 plain words or held a name: ${refused.join(', ')}.`, '')
  return `${lines.join('\n').trimEnd()}\n`
}

export const readLines = (text) => text.split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))

async function main(args) {
  const today = day(new Date())
  const config = JSON.parse(readFileSync(join(HARNESS, 'config/skill-search.json'), 'utf8'))
  const ledger = join(HARNESS, 'state/observations')
  const rows = readdirSync(ledger).filter((f) => /^\d{4}-\d{2}\.jsonl$/.test(f)).sort().slice(-3).flatMap((f) => readLines(readFileSync(join(ledger, f), 'utf8')))
  const problems = recentProblems(rows, { today, days: config.days })
  const planned = plan(problems, config, { today })
  if (args.includes('--plan')) {
    console.log(`${problems.length} problems recorded in ${config.days} days. Would search for:`)
    for (const s of planned.searches) console.log(`- ${s.words} (${s.id}, ${s.records.length} recorded)`)
    return
  }
  const answers = []
  const next = planned.searches.entries()
  const ask = async () => { for (const [i, s] of next) answers[i] = await search(s.words).catch((e) => ({ error: e.said ? e.message : 'the search failed' })) }
  await Promise.all([ask(), ask(), ask()]) // one answer takes seven seconds, so three are asked for at a time
  if (planned.searches.length && answers.every((a) => a.error)) {
    console.error(`No search was answered, so the list was not changed. ${answers[0].error}`)
    process.exitCode = 1
    return
  }
  const file = (name) => join(HARNESS, HOME, name)
  const list = makeList(planned, answers, {
    today, days: config.days, problems: problems.length, resultsEach: config.results_each,
    before: existsSync(file('latest.json')) ? JSON.parse(readFileSync(file('latest.json'), 'utf8')) : null,
    reviews: readReviews(readFileSync(file('reviews.jsonl'), 'utf8')),
  })
  writeFileSync(file('latest.json'), `${JSON.stringify(list, null, 1)}\n`)
  writeFileSync(file('latest.md'), render(list))
  console.log(render(list))
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main(process.argv.slice(2))
