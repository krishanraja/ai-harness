#!/usr/bin/env node
/**
 * Renders Krish's goals: seven for October 2031 and the four steps down to each.
 *
 * The one home is state/goals.yaml. This writes two checked copies of it:
 * skills/krish-principles/references/goals.md, which a session reads or fetches
 * with Control Center get_skill, and state/goals.json, which other repositories
 * read. Neither is edited by hand: by default the script only checks, and fails
 * when a copy differs or a goal breaks a rule below.
 *
 *   node scripts/render-goals.mjs          check (the default, so a gate can never write)
 *   node scripts/render-goals.mjs --write  write both copies after a change to state/goals.yaml
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
export const SOURCE = 'state/goals.yaml'
export const MD_PATH = 'skills/krish-principles/references/goals.md'
export const JSON_PATH = 'state/goals.json'
const CORE = 'skills/krish-principles/references/who-krish-is.md'
/** What a private goal says here. This repository is public, so its words and figures live elsewhere. */
export const PRIVATE_TEXT = 'The words and the figure are private. Control Center holds them.'
/**
 * Words only this fleet understands. A goal's name must make sense by itself to someone who has never met Krish or
 * seen a project (Ruling, Krish, 2026-12-25: "Everything needs to be able to be understood easily by anyone with no
 * context"), so a name with one of these is refused and has to say the thing itself.
 */
const SHORTHAND = /\b(?:fleet|harness|ladder|sprints?|brains?|on the record|vouch\w*|empire|dynasty|cash months?|locked|scored|the four|his standard|streams?|observatory|canon|U[1-5])\b/i
/** A name's shortest length in words: fewer than this is a label, not a sentence. */
const NAME_WORDS = [5, 16]
/** Shorthand that a public goal's own text may not use either, because nothing beside it says what it means. */
const TEXT_SHORTHAND = /\b(?:machine calls?|lock receipts?|the rooms|his press|real chance|the harness|the fleet|cash month|dry run)\b/i
const flat = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()

/** Every rule the goals break. `core` is the profile that holds his exact Ikigai lines. Empty means sound. Pure. */
export function goalProblems(doc, core) {
  const out = []
  const horizons = (doc.horizons ?? []).map((h) => h.id)
  const goals = doc.goals ?? []
  if (horizons.length < 2) return ['state/goals.yaml has no horizons']
  if (!goals.length) return ['state/goals.yaml has no goals']
  if (!flat(doc.top?.line)) out.push('top.line is missing: the one line above every goal')
  const by = new Map()
  for (const g of goals) { if (by.has(g.id)) out.push(`${g.id}: listed twice`); by.set(g.id, g) }
  const names = new Set()
  const profile = flat(core)
  for (const g of goals) {
    const at = horizons.indexOf(g.horizon)
    if (!/^[a-z][a-z0-9-]{2,60}$/.test(g.id ?? '')) out.push(`${g.id}: an id is lower-case words joined by hyphens`)
    if (at < 0) { out.push(`${g.id}: horizon "${g.horizon}" is not one of ${horizons.join(', ')}`); continue }
    const words = flat(g.name).split(' ').length
    if (words < NAME_WORDS[0] || words > NAME_WORDS[1]) out.push(`${g.id}: a name is a plain sentence of ${NAME_WORDS.join(' to ')} words`)
    const short = SHORTHAND.exec(flat(g.name))?.[0] ?? (g.public === false ? undefined : TEXT_SHORTHAND.exec(`${flat(g.statement)} ${flat(g.known_by)}`)?.[0])
    if (short) out.push(`${g.id}: "${short}" is our own shorthand. Say the thing itself, so someone who has never seen this project understands it`)
    if (names.has(flat(g.name))) out.push(`${g.id}: the name "${g.name}" is used twice`)
    names.add(flat(g.name))
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g.by ?? '')) out.push(`${g.id}: by is a date`)
    if (typeof g.public !== 'boolean') out.push(`${g.id}: public is true or false`)
    if (!flat(g.statement) || !flat(g.known_by)) out.push(`${g.id}: needs a statement and known_by`)
    if (g.public === false && (g.statement !== PRIVATE_TEXT || g.known_by !== PRIVATE_TEXT)) out.push(`${g.id}: a private goal carries its name only, because this repository is public`)
    if (!flat(g.ikigai) || !profile.includes(flat(g.ikigai))) out.push(`${g.id}: its Ikigai line is not word for word in ${CORE}`)
    if (at === 0) {
      if (g.leads_to !== 'ikigai') out.push(`${g.id}: a five-year goal leads to the Ikigai`)
      if (g.thread !== g.id) out.push(`${g.id}: a five-year goal starts its own thread`)
      const steps = horizons.slice(1).filter((h) => !goals.some((x) => x.thread === g.id && x.horizon === h))
      if (steps.length) out.push(`${g.id}: no step at ${steps.join(', ')}`)
      continue
    }
    const up = by.get(g.leads_to)
    if (!up) { out.push(`${g.id}: leads to "${g.leads_to}", which is not a goal`); continue }
    if (horizons.indexOf(up.horizon) !== at - 1) out.push(`${g.id}: leads to ${up.id}, which is not one step up`)
    if (up.thread !== g.thread) out.push(`${g.id}: leads to ${up.id}, which is on another thread`)
    if ((up.by ?? '') <= (g.by ?? '')) out.push(`${g.id}: its date is not before the goal it leads to`)
  }
  if (/\u2014/.test(JSON.stringify(doc))) out.push('an em dash')
  // A money size is his to rule on and never public.
  if (/[$\u00a3\u20ac]\s?\d|\b\d[\d,.]*\s?(?:million|billion)?\s?(?:dollars|pounds)\b|\bbillion\b/i.test(JSON.stringify(doc))) out.push('a money figure: this repository is public')
  return out
}

/** From a goal up to its five-year goal, the goal itself first. Pure. */
export function chainOf(doc, id) {
  const by = new Map(doc.goals.map((g) => [g.id, g]))
  const out = []
  for (let g = by.get(id); g && !out.includes(g); g = by.get(g.leads_to)) out.push(g)
  return out
}

export function renderMd(doc) {
  const top = doc.goals.filter((g) => g.leads_to === 'ikigai')
  const out = [
    '# Krish\'s goals',
    '',
    `<!-- Generated by scripts/render-goals.mjs from ${SOURCE}. Do not edit by hand: change that file. -->`,
    '',
    'The order, top to bottom: his Ikigai, then these goals, then each repository\'s North Star and its number, then the vision, then judgement, taste and standards (`contract/north-star-metric.md`, "What sits above the number").',
    '',
    'The one line everything points up to, in his words (Krish, 2026-12-25: "All 3 in one"). It guides what a tool does. No tool says it back to him.',
    '',
    `> ${flat(doc.top?.line)}`,
    '',
    `Who it is for: ${flat(doc.top?.for_whom)}`,
    '',
    `There are ${top.length} goals for October 2031. Each has four steps down to it, and each step leads to the one above. Before you start, say which goal the task moves. A North Star names its goal in its \`Serves:\` line.`,
    '',
    '"His number" marks a number Krish set. "Proposed" marks one a session drafted. It is not his until he says so, so never treat it as set, and never use it to change a North Star. A reading says where things stand. It is never a limit on what he can build.',
    '',
  ]
  for (const t of top) {
    out.push(`## ${t.name}`, '', `By October 2031. Ikigai: "${flat(t.ikigai)}"`, '', t.statement, '')
    out.push('| By | Step | What is true | How we know |', '|---|---|---|---|')
    for (const h of doc.horizons.slice(1)) {
      const g = doc.goals.find((x) => x.thread === t.id && x.horizon === h.id)
      const c = (s) => flat(s).replace(/\|/g, '/')
      out.push(g.public ? `| ${g.by} | ${c(g.name)} | ${c(g.statement)} | ${c(g.known_by)} |` : `| ${g.by} | ${c(g.name)} | Private. Control Center holds it. | Private. |`)
    }
    out.push('')
  }
  return out.join('\n')
}

export function renderJson(doc) {
  return `${JSON.stringify({ _generated: `by scripts/render-goals.mjs from ${SOURCE}. Do not edit by hand: change that file.`, version: doc.version, top: doc.top, horizons: doc.horizons, goals: doc.goals }, null, 2)}\n`
}

function main() {
  const doc = parseYaml(readFileSync(join(HARNESS, SOURCE), 'utf8'))
  const problems = goalProblems(doc, readFileSync(join(HARNESS, CORE), 'utf8'))
  if (problems.length) { for (const p of problems) console.error(`FAIL  ${p}`); process.exit(1) }
  let stale = 0
  for (const [path, want] of [[MD_PATH, renderMd(doc)], [JSON_PATH, renderJson(doc)]]) {
    const file = join(HARNESS, path)
    const have = existsSync(file) ? readFileSync(file, 'utf8') : null
    if (have === want) { console.log(`ok    ${path}`); continue }
    if (process.argv.includes('--write')) { writeFileSync(file, want); console.log(`wrote ${path}`); continue }
    console.error(`stale ${path}: run node scripts/render-goals.mjs --write`); stale++
  }
  if (stale) process.exit(1)
  console.log(`GOALS OK: ${doc.goals.length} goals on ${new Set(doc.goals.map((g) => g.thread)).size} threads`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
