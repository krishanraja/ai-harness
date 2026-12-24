#!/usr/bin/env node
/**
 * Every skill in skills/ ships with the written cases the quality standard asks for.
 *
 * contract/active-skill-quality-standard.md sets the least number of trigger cases
 * (Gate 2) and behaviour cases (Gate 6) for each class of skill. scripts/Test-Harness.ps1
 * holds the suites it names one by one, so a skill nobody added to that list was never
 * counted: tool-router went from its admission on 2026-10-29 to 2026-12-24 that way.
 * This reads the folders instead of a list, and reads the numbers from the standard.
 *
 *   node scripts/check-skill-cases.mjs                      fails when a skill is short of cases
 *   node scripts/check-skill-cases.mjs --changed BASE HEAD  says which changed skills changed no
 *                                                           case (Gate 10). Reports, never fails.
 *   node scripts/check-skill-cases.mjs --self-test          plants each fault and expects it caught
 *
 * It counts cases. It never runs one, so a pass says nothing about what a client does.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const STANDARD = 'contract/active-skill-quality-standard.md'
const TRIGGER = ['positive', 'negative', 'adversarial_collision']
const BEHAVIOR = ['nominal', 'failure_edge', 'authority_security', 'handoff_collision']
// The "Always-on/core" and "Narrow tool/reference" classes, as scripts/Test-Harness.ps1 lists them.
const CORE = ['krish-principles', 'strategy-brief', 'verification-loop']
const NARROW = ['design-intelligence-search', 'instantly-operator', 'locked-revision', 'n8n-operator', 'video-engine']
// Written by scripts/render-capabilities.mjs from the other skills, so it is no change to its own skill.
const GENERATED = 'skills/krish-principles/references/capabilities.md'

/** The minimum tables of the standard, as { core, domain, narrow } for triggers and behaviours. */
export function floors(standard) {
  const rows = (label, width) => standard.split('\n')
    .filter((line) => line.startsWith(`| ${label} |`))
    .map((line) => line.split('|').slice(2, -1).map((cell) => Number(cell.trim())))
    .filter((cells) => cells.length === width && cells.every((n) => Number.isInteger(n) && n > 0))
  const read = (label) => {
    const [trigger, behavior] = [rows(label, TRIGGER.length), rows(label, BEHAVIOR.length)]
    if (trigger.length !== 1 || behavior.length !== 1) throw new Error(`${STANDARD} no longer has one minimum row for "${label}" in each table`)
    return { trigger: trigger[0], behavior: behavior[0] }
  }
  return { core: read('Always-on/core'), domain: read('Domain/producer/validator'), narrow: read('Narrow tool/reference') }
}

/** skills: folder names. suites: file name in evals/ -> its text. Returns the faults, as sentences. */
export function faults(skills, suites, minimum) {
  const found = skills.length ? [] : ['skills/ holds no skill, so nothing was counted']
  const parsed = new Map()
  const read = (file) => {
    if (!parsed.has(file)) {
      parsed.set(file, suites[file].replace(/^\uFEFF/, '').split(/\r?\n/).flatMap((line, i) => {
        if (!line.trim()) return []
        let one = null
        try { one = JSON.parse(line) } catch { /* reported below, like any line that is not a case */ }
        if (one && typeof one === 'object') return [one]
        found.push(`evals/${file} line ${i + 1} is not a case written as JSON`)
        return []
      }))
    }
    return parsed.get(file)
  }
  for (const skill of skills) {
    for (const [kind, categories] of [['trigger', TRIGGER], ['behavior', BEHAVIOR]]) {
      const own = `${skill}-${kind}-cases.jsonl`
      const shared = `core-${kind}-cases.jsonl`
      const inCore = CORE.includes(skill)
      const cases = inCore ? (suites[shared] === undefined ? [] : read(shared).filter((c) => c.skill === skill))
        : suites[own] === undefined ? [] : read(own)
      if (!cases.length) { found.push(`${skill} has no ${kind} cases: add evals/${inCore ? shared : own}`); continue }
      const where = `evals/${inCore ? shared : own}`
      const want = minimum[inCore ? 'core' : NARROW.includes(skill) ? 'narrow' : 'domain'][kind]
      categories.forEach((category, i) => {
        const have = cases.filter((c) => c.category === category).length
        if (have < want[i]) found.push(`${skill} has ${have} ${category} ${kind} cases in ${where}; the standard asks for ${want[i]}`)
      })
      const ids = cases.map((c) => c.id)
      if (ids.some((id) => typeof id !== 'string' || !id.trim())) found.push(`${skill} has a ${kind} case with no id in ${where}`)
      const twice = [...new Set(ids.filter((id, i) => id && ids.indexOf(id) !== i))]
      if (twice.length) found.push(`${skill} repeats the ${kind} case id ${twice.join(', ')} in ${where}`)
      if (kind === 'trigger') {
        const wrong = cases.filter((c) => typeof c.should_trigger !== 'boolean' ||
          (c.category === 'positive' && !c.should_trigger) || (c.category === 'negative' && c.should_trigger))
        if (wrong.length) found.push(`${skill} has trigger cases whose should_trigger is missing or disagrees with their category: ${wrong.map((c) => c.id).join(', ')}`)
      }
    }
  }
  return found
}

/** files: paths a change touched. Returns one { skill, cases } per changed skill. */
export function changedSkills(files) {
  const touched = files.filter((f) => f !== GENERATED).map((f) => /^skills\/([^/]+)\//.exec(f)?.[1]).filter(Boolean)
  return [...new Set(touched)].sort().map((skill) => ({
    skill,
    // The whole name, because "mindmake" also begins "mindmake-os".
    cases: files.filter((f) => ['trigger', 'behavior', 'regression'].some((kind) => f === `evals/${CORE.includes(skill) ? 'core' : skill}-${kind}-cases.jsonl`) ||
      ['evals/skill-routing-cases.jsonl', 'evals/global-chain-cases.jsonl'].includes(f)),
  }))
}

const load = () => ({
  skills: readdirSync(join(ROOT, 'skills'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(ROOT, 'skills', d.name, 'SKILL.md'))).map((d) => d.name),
  suites: Object.fromEntries(readdirSync(join(ROOT, 'evals')).filter((f) => /-(trigger|behavior)-cases\.jsonl$/.test(f))
    .map((f) => [f, readFileSync(join(ROOT, 'evals', f), 'utf8')])),
  minimum: floors(readFileSync(join(ROOT, STANDARD), 'utf8')),
})

function selfTest() {
  const minimum = floors([
    '| Always-on/core | 2 | 2 | 1 |', '| Domain/producer/validator | 1 | 1 | 1 |', '| Narrow tool/reference | 1 | 1 | 1 |',
    '| Always-on/core | 1 | 1 | 1 | 1 |', '| Domain/producer/validator | 1 | 1 | 1 | 1 |', '| Narrow tool/reference | 1 | 1 | 1 | 1 |'].join('\n'))
  const trigger = (edit = (c) => c) => TRIGGER.map((category, i) => edit({ id: `t${i}`, category, should_trigger: i === 0 })).map((c) => JSON.stringify(c)).join('\n')
  const behavior = BEHAVIOR.map((category, i) => JSON.stringify({ id: `b${i}`, category })).join('\n')
  const good = { 'a-trigger-cases.jsonl': trigger(), 'a-behavior-cases.jsonl': behavior }
  const without = (key) => Object.fromEntries(Object.entries(good).filter(([k]) => k !== key))
  const cases = [
    ['a complete skill passes', faults(['a'], good, minimum), 0],
    ['a new skill with no cases is caught', faults(['a', 'b'], good, minimum), 2],
    ['a removed behaviour suite is caught', faults(['a'], without('a-behavior-cases.jsonl'), minimum), 1],
    ['a category below the standard is caught', faults(['a'], { ...good, 'a-trigger-cases.jsonl': trigger().split('\n').slice(0, 2).join('\n') }, minimum), 1],
    ['a trigger case with no should_trigger is caught', faults(['a'], { ...good, 'a-trigger-cases.jsonl': trigger(({ should_trigger, ...c }) => c) }, minimum), 1],
    ['a positive case marked false is caught', faults(['a'], { ...good, 'a-trigger-cases.jsonl': trigger((c) => ({ ...c, should_trigger: false })) }, minimum), 1],
    ['a repeated id is caught', faults(['a'], { ...good, 'a-trigger-cases.jsonl': trigger((c) => ({ ...c, id: 'same' })) }, minimum), 1],
    ['a line that is no case is reported, not a crash', faults(['a'], { ...good, 'a-trigger-cases.jsonl': `${trigger()}\nnull\n{` }, minimum), 2],
    ['a file saved with a byte order mark is read', faults(['a'], { ...good, 'a-trigger-cases.jsonl': `\uFEFF${trigger()}` }, minimum), 0],
    ['an empty skills folder is no pass', faults([], good, minimum), 1],
    ['a core skill is held to the core numbers', faults([CORE[0]], {
      'core-trigger-cases.jsonl': trigger((c) => ({ ...c, skill: CORE[0] })),
      'core-behavior-cases.jsonl': BEHAVIOR.map((category, i) => JSON.stringify({ id: `b${i}`, category, skill: CORE[0] })).join('\n') }, minimum), 2],
    ['a skill changed without a case is named', changedSkills(['skills/a/SKILL.md', 'evals/b-trigger-cases.jsonl']).filter((s) => !s.cases.length), 1],
    ["another skill's case does not count", changedSkills(['skills/a/SKILL.md', 'evals/a-os-trigger-cases.jsonl']).filter((s) => !s.cases.length), 1],
    ['a skill changed with its case is not', changedSkills(['skills/a/SKILL.md', 'evals/a-behavior-cases.jsonl']).filter((s) => !s.cases.length), 0],
    ['the generated roster is no skill change', changedSkills([GENERATED]), 0],
  ]
  let missing = false
  try { floors('no tables') } catch { missing = true }
  cases.push(['a standard without its tables is refused', missing ? [] : ['read'], 0])
  const bad = cases.filter(([, got, want]) => got.length !== want)
  for (const [name, got] of cases) console.log(`${bad.some((b) => b[0] === name) ? 'FAIL' : 'ok  '} ${name}${got.length ? ` (${got.length})` : ''}`)
  if (bad.length) { console.error('check-skill-cases: the self-test failed.'); process.exit(1) }
}

function report(base, head) {
  let files
  try {
    files = execFileSync('git', ['diff', '--name-only', '-z', base, head, '--'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\0').filter(Boolean)
  } catch {
    console.log('Skill cases: the two revisions could not be compared here, so nothing is reported.')
    return
  }
  const changed = changedSkills(files)
  if (!changed.length) { console.log('Skill cases: no skill changed.'); return }
  for (const { skill, cases } of changed) {
    if (cases.length) { console.log(`Skill cases: ${skill} changed, with ${cases.join(', ')}.`); continue }
    const text = `${skill} changed and no case in evals/ did. Gate 10 of ${STANDARD} asks each accepted change to add or update one. Add it, or say in the closeout note why none fits.`
    // The plain line goes to the run summary, the annotation to the pull request.
    console.log(`Skill cases: ${text}`)
    console.error(`::warning title=No case for a skill change::${text}`)
  }
}

const args = process.argv.slice(2)
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (args[0] === '--self-test') selfTest()
  else if (args[0] === '--changed') report(args[1] || 'HEAD^1', args[2] || 'HEAD')
  else if (args.length) { console.error('usage: node scripts/check-skill-cases.mjs [--self-test | --changed BASE HEAD]'); process.exit(2) }
  else {
    const { skills, suites, minimum } = load()
    const found = faults(skills, suites, minimum)
    for (const f of found) console.error(`::error title=Skill cases::${f}`)
    if (found.length) process.exit(1)
    console.log(`Skill cases: ${skills.length} skills each have the trigger and behaviour cases the standard asks for.`)
  }
}
