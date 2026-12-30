#!/usr/bin/env node
/**
 * The always-on context budget: measure it, and the change a commit range makes.
 *
 * "Smarter" that costs every session more context is not free; the catalogue and
 * the always-on skills are paid for on every turn of every client. The surface
 * is declared in contract/context-budget.yaml and measured in characters.
 *
 *   node scripts/context-budget.mjs                       measure the working tree
 *   node scripts/context-budget.mjs --base <ref> --head <ref>   the change between two refs
 *   node scripts/context-budget.mjs --base <ref> --head <ref> --enforce
 *        fail when the range grows the surface without a `Growth justified:` line
 *   node scripts/context-budget.mjs --canon-words
 *        count the words of the canon block against its ceiling; exit 1 when over
 *   --json   machine-readable output
 *
 * The character budget above reports and never fails, and the surface grew by
 * half in ten weeks under it. The canon block, the shared rules every
 * repository's AGENTS.md carries, therefore has a ceiling in words that does
 * fail (canon_block_max_words in the same file): adding words there means
 * cutting as many. scripts/validate-surfaces.mjs enforces it on every pull
 * request with the functions below.
 *
 * Dependency-free. Reading a ref goes through `git show`, so it never checks
 * anything out.
 */

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'
import { renderBody } from './render.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const args = process.argv.slice(2)
const has = (f) => args.includes(f)
const flag = (f) => { const i = args.indexOf(f); return i === -1 ? null : args[i + 1] }

export function loadBudget(root = HARNESS) {
  return parseYaml(readFileSync(join(root, 'contract/context-budget.yaml'), 'utf8'))
}

/** The `description:` value from a SKILL.md front matter, or ''. */
export function description(text) {
  const fm = String(text).match(/^---\n([\s\S]*?)\n---/)
  if (!fm) return ''
  const m = fm[1].match(/^description:\s*(.*)$/m)
  if (!m) return ''
  return m[1].trim().replace(/^"(.*)"$/, '$1')
}

/** A reader for the working tree, or for one git ref. Missing files read as ''. */
export function reader(ref = null, root = HARNESS) {
  if (!ref) return { read: (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), 'utf8') : ''), list: (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)) : []) }
  const git = (a) => { try { return execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }) } catch { return '' } }
  return {
    read: (p) => git(['show', `${ref}:${p}`]),
    list: (dir) => git(['ls-tree', '--name-only', `${ref}:${dir}`]).split('\n').filter(Boolean),
  }
}

export function measure(budget, r) {
  const files = {}
  for (const f of budget.files || []) files[f] = r.read(f).length
  let descriptions = 0
  for (const name of r.list('skills')) descriptions += description(r.read(`skills/${name}/SKILL.md`)).length
  const fileTotal = Object.values(files).reduce((a, b) => a + b, 0)
  return { files, file_total: fileTotal, descriptions, total: fileTotal + descriptions }
}

export function delta(before, after) {
  const files = {}
  for (const f of new Set([...Object.keys(before.files), ...Object.keys(after.files)])) {
    const d = (after.files[f] || 0) - (before.files[f] || 0)
    if (d) files[f] = d
  }
  return { files, descriptions: after.descriptions - before.descriptions, total: after.total - before.total }
}

/** Words as a reader counts them: runs of characters between spaces and line ends. */
export const countWords = (text) => String(text).split(/\s+/).filter(Boolean).length

/** The repository the ceiling is measured on: one rules file, and the who-Krish paragraph. */
export const CEILING_REPO = { name: 'the reference repository', rules_files: ['AGENTS.md'] }

/** The canon block's length in words, as every repository's AGENTS.md carries it. */
export const canonBlockWords = () => countWords(renderBody(CEILING_REPO))

/** Krish's own line for a higher ceiling. It is checked against its session like every ruling line (scripts/ruling-check.mjs). */
const RAISED_BY_KRISH = /^Ruling \(Krish, \d{4}-\d{2}-\d{2}\):.*canon word ceiling/im

/**
 * What is wrong with the canon block's length, one sentence each; none when it
 * is inside its ceiling. `mainCeiling` is the ceiling on main, or null when it
 * cannot be read, and `log` the commit bodies since main. Pure.
 */
export function ceilingProblems({ words, ceiling, mainCeiling = null, log = '' }) {
  if (!Number.isSafeInteger(ceiling) || ceiling <= 0) return ['contract/context-budget.yaml has no canon_block_max_words, so the canon block has no ceiling']
  const problems = []
  if (words > ceiling) problems.push(`the canon block is ${words} words and its ceiling is ${ceiling}: cut ${words - ceiling} before adding any`)
  if (Number.isSafeInteger(mainCeiling) && ceiling > mainCeiling && !RAISED_BY_KRISH.test(String(log))) {
    problems.push(`the canon word ceiling went up from ${mainCeiling} to ${ceiling}; only a commit whose body has a "Ruling (Krish, YYYY-MM-DD):" line naming the canon word ceiling raises it`)
  }
  return problems
}

/** The ceiling on main and the commit bodies since it, or nulls where git cannot say (no remote, a bare export). */
export function ceilingOnMain(root = HARNESS, ref = 'origin/main') {
  const git = (a) => { try { return execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }) } catch { return null } }
  const file = git(['show', `${ref}:contract/context-budget.yaml`])
  let mainCeiling = null
  try { mainCeiling = file == null ? null : parseYaml(file).canon_block_max_words ?? null } catch { mainCeiling = null }
  return { mainCeiling: Number.isSafeInteger(mainCeiling) ? mainCeiling : null, log: git(['log', '--format=%B', `${ref}..HEAD`]) ?? '' }
}

/** True when a commit body in the range states why the growth earns its place. */
export function justified(log) {
  return /^Growth justified:\s*\S/m.test(String(log))
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const budget = loadBudget()
  if (has('--canon-words')) {
    const words = canonBlockWords()
    const ceiling = budget.canon_block_max_words
    const problems = ceilingProblems({ words, ceiling, ...ceilingOnMain() })
    if (has('--json')) console.log(JSON.stringify({ words, ceiling, problems }))
    else {
      console.log(`Canon block: ${words} words, ceiling ${ceiling}.${words < ceiling ? ` It is ${ceiling - words} under: lower canon_block_max_words to ${words} to keep the cut.` : ''}`)
      for (const p of problems) console.error(`FAIL  ${p}`)
    }
    process.exit(problems.length ? 1 : 0)
  }
  const base = flag('--base')
  const head = flag('--head')
  if (!base) {
    const m = measure(budget, reader())
    if (has('--json')) { console.log(JSON.stringify(m)); process.exit(0) }
    console.log(`Always-on context: ${m.total.toLocaleString('en-US')} characters (${m.file_total.toLocaleString('en-US')} in files, ${m.descriptions.toLocaleString('en-US')} in skill descriptions).`)
    process.exit(0)
  }
  const before = measure(budget, reader(base))
  const after = measure(budget, reader(head === 'WORKTREE' ? null : head || 'HEAD'))
  const d = delta(before, after)
  // A shallow clone may not hold the merge base; an unreadable log is "no
  // justification found", never a crash that hides the measurement.
  let log = ''
  if (head && head !== 'WORKTREE') { try { log = execFileSync('git', ['-C', HARNESS, 'log', '--format=%B', `${base}..${head}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }) } catch { log = '' } }
  const ok = d.total <= 0 || justified(log)
  if (has('--json')) console.log(JSON.stringify({ before: before.total, after: after.total, delta: d, justified: justified(log), ok }))
  else {
    const sign = (n) => (n > 0 ? `+${n}` : `${n}`)
    console.log(`### Always-on context\n`)
    console.log(`${before.total.toLocaleString('en-US')} -> ${after.total.toLocaleString('en-US')} characters (${sign(d.total)}). Policy: ${budget.policy}.`)
    for (const [f, n] of Object.entries(d.files)) console.log(`- ${f}: ${sign(n)}`)
    if (d.descriptions) console.log(`- skill descriptions: ${sign(d.descriptions)}`)
    if (d.total > 0) console.log(justified(log) ? '\nGrowth is justified in a commit body.' : '\nGrowth without a `Growth justified:` line in any commit body.')
  }
  if (has('--enforce') && !ok) process.exit(1)
}
