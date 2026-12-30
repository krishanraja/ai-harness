#!/usr/bin/env node
/**
 * Surface validator: the hard gate the renderer runs behind.
 *
 * It asserts the things that, if they ever stopped being true, would let the
 * canon rot quietly rather than loudly:
 *
 *   - the canon block is inside its word ceiling, so a new rule there costs an old one
 *   - every bold clause of the canon block names the check that holds it, or says none
 *   - the block body still matches the sha256 on its own start marker
 *   - the adapters are what the templates render, not hand edits
 *   - the fleet list here and the docs steward's fleet.json name the same repos
 *   - no machine-specific absolute path has crept back into the canon
 *   - authored surfaces obey the machine-checkable em dash voice rule
 *
 * Dependency-free, and it never writes.
 *
 *   node scripts/validate-surfaces.mjs [--fleet-json <path to docs/steward/fleet.json>]
 *                                      [--repos-root <dir holding the checkouts>]
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'
import { renderBlock, inspect, START } from './render.mjs'
import { check as checkRuleProvenance, extract as extractRules, CANON_BLOCK, CANON_CHECKS } from './brain-rules.mjs'
import { canonSyncProblems, canonExcludedRepos, isCanonSynced } from './lib/fleet.mjs'
import { isInertKnowledgeLine, sourceEvidenceSeals, policyAt } from './repository-brain.mjs'
import { loadLedger } from './propose.mjs'
import { loadBudget, canonBlockWords, ceilingProblems, ceilingOnMain } from './context-budget.mjs'
import { readRegister, unchecked } from './canon-checks.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const args = process.argv.slice(2)
const flag = (f) => { const i = args.indexOf(f); return i === -1 ? null : args[i + 1] }

const MAX_BLOCK_LINES = 60

const fail = []
const warn = []
const ok = []
const F = (m) => fail.push(m)
const W = (m) => warn.push(m)
const O = (m) => ok.push(m)

const read = (rel) => readFileSync(join(HARNESS, rel), 'utf8')
const fleet = parseYaml(read('state/fleet.yaml'))
const paths = parseYaml(read('contract/paths.yaml'))

// block length
// The limit of 60 lines below never stopped the block growing: it grew
// sideways, and on 2026-12-30 its 49 lines held 2,727 words. Words are what a
// session reads, so words are capped too (contract/context-budget.yaml). The
// line limit stays because the reconciler's diff counts on a short block.
{
  const words = canonBlockWords()
  const ceiling = loadBudget().canon_block_max_words
  const problems = ceilingProblems({ words, ceiling, ...ceilingOnMain() })
  for (const p of problems) F(p)
  if (!problems.length) O(`canon block is ${words} words, inside its ceiling of ${ceiling}`)
}
// every rule names its check
// A clause added to the canon without a row here would be one more rule that
// nothing holds and nobody listed (contract/canon-checks.yaml).
{
  const { rows, problems, stale } = readRegister()
  for (const p of problems) F(p)
  if (stale) W(stale)
  if (!problems.length) O(`${rows.length} canon clauses each name their check or say none (${unchecked(rows).length} say none)`)
}
for (const repo of fleet.repos) {
  const block = renderBlock(repo)
  const lines = block.split('\n').length
  if (lines > MAX_BLOCK_LINES) F(`canon block for ${repo.name} is ${lines} lines, limit ${MAX_BLOCK_LINES}`)
  const state = inspect(block)
  if (!state.present) F(`canon block for ${repo.name} does not parse back`)
  else if (!state.intact) F(`canon block for ${repo.name} does not match its own stamp`)
  const windowsState = inspect(block.replace(/\n/g, '\r\n'))
  if (!windowsState.present) F(`canon block for ${repo.name} cannot classify CRLF transport as byte drift`)
}
O(`canon block renders and self-verifies for ${fleet.repos.length} repos, longest under ${MAX_BLOCK_LINES} lines`)

// canon sync exclusions
// A repository can stay in the fleet (for steward parity and the observer)
// while being out of the canon rollout. The flag must be a real boolean and an
// exclusion must say why, or a typo could quietly drop a repository from the
// sync, or the sync could keep writing to one its owner ruled out.
{
  const problems = canonSyncProblems(fleet)
  for (const m of problems) F(`state/fleet.yaml ${m}`)
  if (!problems.length) {
    const ex = canonExcludedRepos(fleet).map((r) => r.name)
    O(`canon sync flags well formed; excluded from the rollout: ${ex.length ? ex.join(', ') : 'none'}`)
  }
}

// adapters
const REQUIRED = ['krish-operating-contract.md', 'skill-routing-contract.md', 'krish-principles', 'strategy-brief', 'verification-loop']
for (const a of fleet.adapters) {
  const abs = join(HARNESS, a.output)
  if (!existsSync(abs)) { F(`missing adapter ${a.output}`); continue }
  const text = readFileSync(abs, 'utf8')
  for (const r of REQUIRED) if (!text.includes(r)) F(`adapter ${a.output} lost the ${r} reference`)
  if (!existsSync(join(HARNESS, a.template))) F(`adapter ${a.output} names a template that does not exist: ${a.template}`)
}
O(`${fleet.adapters.length} adapters present, each carrying all ${REQUIRED.length} required references`)

// paths.yaml covers everything
const named = Object.keys(paths.roots)
for (const [id, s] of Object.entries(paths.surfaces)) {
  for (const n of named) if (!(n in s)) F(`surface ${id} does not define the named root ${n}`)
  if (!s.os) F(`surface ${id} does not declare an os`)
}
for (const t of [...fleet.adapters.map((a) => a.template), 'contract/templates/canon-block.md']) {
  const text = read(t)
  for (const m of text.matchAll(/\{\{([a-z_]+)\}\}/g)) {
    const n = m[1]
    if (['release', 'sha', 'rendered', 'skill_count', 'rules_files', 'who_krish'].includes(n)) continue
    if (!named.includes(n)) F(`template ${t} uses {{${n}}}, which is not a named root in contract/paths.yaml`)
  }
}
// 4.7: the 4 Oct Mindmaker-OS RULES.md predates the 22 Oct Drive layout. No
// surface may route file placement through it again.
const RETIRED_RULES = /Mindmaker-OS[\\/]architecture[\\/]RULES\.md/i
for (const [id, s] of Object.entries(paths.surfaces)) {
  if (s.rules_file && RETIRED_RULES.test(String(s.rules_file))) F(`surface ${id} rules_file still points at the retired 4 Oct RULES.md`)
}
O(`${Object.keys(paths.surfaces).length} surfaces define all ${named.length} named roots`)

// no absolute paths in the canon
const canonFiles = []
const walk = (dir) => {
  for (const e of readdirSync(join(HARNESS, dir))) {
    const rel = `${dir}/${e}`
    if (statSync(join(HARNESS, rel)).isDirectory()) walk(rel)
    else if (/\.(md|mdc)$/.test(e)) canonFiles.push(rel)
  }
}
walk('contract')
const ABS = /[A-Z]:\\Users\\|[A-Z]:\\My Drive|\/home\/[a-z]+\//
for (const f of canonFiles) {
  if (f.startsWith('contract/templates/')) continue
  const text = read(f)
  text.split('\n').forEach((line, i) => { if (ABS.test(line)) F(`${f}:${i + 1} carries a machine-specific absolute path; move it to contract/paths.yaml`) })
}
O(`${canonFiles.length} canon files carry no machine-specific absolute path`)

// no em dash
// Written as an escape rather than the character itself so this file obeys the
// rule it enforces. brain/ holds authored instructions and inert source evidence.
// Only exact observation-ledger reconstructions qualify as source data; accepted
// knowledge and the other authored surfaces retain the text-style check.
const EM_DASH = '\u2014'
// Derive provenance independently from the observation ledger, not a row's self-reported status.
const sourceSeals=sourceEvidenceSeals(loadLedger(HARNESS),policyAt(HARNESS))
const brainFiles = []
if (existsSync(join(HARNESS, 'brain'))) {
  const walkBrain = (dir) => {
    for (const e of readdirSync(join(HARNESS, dir))) {
      const rel = `${dir}/${e}`
      if (statSync(join(HARNESS, rel)).isDirectory()) walkBrain(rel)
      else if (/\.(md|ya?ml|jsonl)$/.test(e)) brainFiles.push(rel)
    }
  }
  walkBrain('brain')
}
for (const f of [...canonFiles, ...brainFiles, ...fleet.adapters.map((a) => a.output), 'state/fleet.yaml']) {
  const text = read(f)
  text.split('\n').forEach((line, i) => { if (line.includes(EM_DASH)&&!isInertKnowledgeLine(f,line,sourceSeals)) F(`${f}:${i + 1} contains an em dash`) })
}
O(`em dash policy valid for authored canon, templates, adapters and accepted knowledge; inert source observations are data`)

// provenance on every rule
// Every rule in both contracts, and every chapter of every skill, must have an
// entry in brain/rules.yaml carrying its hash and where it came from. Without
// this, "who decided this and when" is unanswerable for almost the whole canon,
// and an edit to a rule is indistinguishable from the rule having always said
// that. The ledger is a sidecar so the contracts stay readable prose.
if (!existsSync(join(HARNESS, 'brain/rules.yaml'))) {
  F('brain/rules.yaml does not exist, so no rule in the canon carries provenance')
} else {
  const { problems, counts } = checkRuleProvenance(read('brain/rules.yaml'))
  for (const m of problems) F(m)
  if (!problems.length) O(`${counts.contract_rules} contract rules and ${counts.skill_sections} skill chapters each carry a hash and a source`)
}

// two live rules, one meaning
// The memory doctrine puts conflict detection at write time first on its list
// of underused techniques, and brain/stores.yaml already records the concrete
// instance: the em dash rule is live in the canon AND live in the abandoned
// standards_registry, "live on both sides", with nothing reconciling 314
// entries against 122. That one is cross-store and is tracked by `contested_by`.
// This check is the other half, inside the canon: two rules in the two
// contracts that say the same thing in different words.
//
// A warning, never a failure. Overlap is evidence a person should read, not
// arithmetic that proves duplication, and the panel is advisory for the same
// reason. Deterministic: token overlap, no model, no embedding.
{
  const STOP = new Set('a an and are as at be but by for from in into is it its no not of on or that the their this to with without you your never always must may can when where which what how who whom whose do does did done'.split(' '))
  const norm = (t) => [...new Set(String(t).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)))]
  // The canon block is the contracts' own summary for every other repository,
  // so it overlaps them by design and is left out of this check. So is the
  // register of its checks, which describes each of its clauses in turn.
  const rules = extractRules().contractRules.filter((r) => r.file !== CANON_BLOCK && r.file !== CANON_CHECKS).map((r) => ({ id: r.id, file: r.file, toks: new Set(norm(r.text)) }))
  const pairs = []
  for (let i = 0; i < rules.length; i++) {
    for (let j = i + 1; j < rules.length; j++) {
      const a = rules[i], b = rules[j]
      // Only across the two contracts. Two chapters of one contract restating
      // each other is a drafting matter; the same rule live in both is the one
      // that makes "which contract wins" unanswerable.
      if (a.file === b.file) continue
      const smaller = a.toks.size <= b.toks.size ? a.toks : b.toks
      if (smaller.size < 4) continue
      let shared = 0
      for (const t of smaller) if ((smaller === a.toks ? b.toks : a.toks).has(t)) shared++
      const overlap = shared / smaller.size
      if (overlap >= 0.7) pairs.push({ a: a.id, b: b.id, overlap })
    }
  }
  for (const x of pairs.sort((m, n) => n.overlap - m.overlap)) {
    W(`${x.a} and ${x.b} live in different contracts and share ${Math.round(x.overlap * 100)} percent of their meaningful words. Decide which one owns the rule, or record why both exist.`)
  }
  if (!pairs.length) O(`no live rule in one contract restates a live rule in the other above the 70 percent overlap bar (${rules.length} rules compared)`)
}

// the registry and its table
// Every canon surface has a registry row, every in-scope row says what it can do,
// how to call it and when, and the neighbours table is the registry's rendering
// (Krish, 2026-11-24). scripts/render-capabilities.mjs holds the rules.
{
  const { registryProblems, renderCapabilities, CAPABILITIES_PATH } = await import('./render-capabilities.mjs')
  const { errors, warnings } = registryProblems(fleet)
  for (const e of errors) F(e)
  for (const w of warnings) W(w)
  const want = renderCapabilities(fleet.registry || []) + '\n'
  const have = existsSync(join(HARNESS, CAPABILITIES_PATH)) ? readFileSync(join(HARNESS, CAPABILITIES_PATH), 'utf8') : null
  if (have !== want) F(`${CAPABILITIES_PATH} differs from the registry; run node scripts/render-capabilities.mjs --write`)
  else O(`registry: ${(fleet.registry || []).length} repositories, ${(fleet.registry || []).filter((r) => r.scope === 'in').length} in the OS, neighbours table current`)
}

// fleet parity with the docs steward
const fleetJsonPath = flag('--fleet-json')
  || [join(HARNESS, 'docs/steward/fleet.json')].find((p) => existsSync(p))
if (!fleetJsonPath || !existsSync(fleetJsonPath)) {
  W('docs/steward/fleet.json not reachable, so repo parity was not checked')
} else {
  const docs = JSON.parse(readFileSync(fleetJsonPath, 'utf8'))
  const lc = (n) => n.toLowerCase()
  const docsNames = new Set(docs.repos.map((r) => lc(r.name)))
  const hereNames = new Set(fleet.repos.map((r) => lc(r.name)))
  for (const n of docsNames) if (!hereNames.has(n)) F(`${n} is in the docs steward fleet but not in state/fleet.yaml`)
  for (const n of hereNames) if (!docsNames.has(n) && n !== lc('ai-harness')) F(`${n} is in state/fleet.yaml but not in the docs steward fleet`)
  if (!hereNames.has(lc('ai-harness'))) F('state/fleet.yaml does not carry ai-harness; the canon must not be exempt from its own treatment')
  O(`repo parity with docs/steward/fleet.json: ${docsNames.size} steward repos, ${hereNames.size} harness surfaces`)
}

// one fleet list
//
// state/fleet.yaml is the only list of repositories (Ruling, Krish, 2026-10-22:
// one system, one writer per fact). Every other list that names the fleet is
// checked against it here, so a repository can never be admitted to one
// writer and missing from the others: the docs steward (above), the central
// steward's dispatch options, the repository administration publisher and its
// profiles. A repository the publisher does not administer is excluded by name.
{
  const lc = (n) => String(n).toLowerCase()
  const names = (r) => [r.name, ...(r.aliases || [])].map(lc)
  const known = new Map(fleet.repos.flatMap((r) => names(r).map((n) => [n, lc(r.name)])))
  const policy = JSON.parse(read('contract/repository-administration.json'))
  const admitted = new Set([...policy.targets, ...policy.excluded].map((n) => known.get(lc(n)) || `unknown:${n}`))
  for (const n of admitted) if (n.startsWith('unknown:')) F(`contract/repository-administration.json names ${n.slice(8)}, which is not in state/fleet.yaml`)
  for (const r of fleet.repos) if (!admitted.has(lc(r.name))) F(`${r.name} is in state/fleet.yaml but the repository administration publisher neither targets nor excludes it`)
  const profileNames = new Set(readdirSync(join(HARNESS, 'brain/repositories')).filter((f) => f.endsWith('.json')).map((f) => lc(f.replace(/\.json$/, ''))))
  for (const t of policy.targets) if (!profileNames.has(lc(t))) F(`${t} is an administration target with no brain/repositories profile`)
  for (const n of profileNames) if (!policy.targets.some((t) => lc(t) === n)) F(`brain/repositories/${n}.json profiles a repository the publisher does not target`)
  const central = read('.github/workflows/docs-steward-central.yml').match(/options:\s*\[([^\]]*)\]/)
  if (!central) F('docs-steward-central.yml has no repository options list')
  else {
    const options = new Set(central[1].split(',').map((o) => known.get(lc(o.trim().replace(/^krishanraja\//, ''))) || `unknown:${o.trim()}`))
    for (const o of options) if (o.startsWith('unknown:')) F(`docs-steward-central.yml offers ${o.slice(8)}, which is not in state/fleet.yaml`)
    for (const t of policy.targets) if (!options.has(known.get(lc(t)))) F(`${t} is administered but missing from docs-steward-central.yml options`)
  }
  O(`one fleet list: ${fleet.repos.length} repos in state/fleet.yaml agree with the steward, the central steward, the publisher (${policy.targets.length} targets, ${policy.excluded.length} excluded) and its profiles`)
}

// blocks in the checkouts, if present
const reposRoot = flag('--repos-root') || join(HARNESS, '..')
let checked = 0
for (const repo of fleet.repos) {
  if (!isCanonSynced(repo)) continue
  const target = join(reposRoot, repo.checkout || repo.name, repo.canon_target)
  if (!existsSync(target)) continue
  const text = readFileSync(target, 'utf8')
  if (!text.includes(START)) continue
  checked++
  const state = inspect(text)
  if (!state.present) { F(`${repo.name}/${repo.canon_target} has a start marker the validator cannot parse`); continue }
  if (!state.intact) W(`${repo.name}/${repo.canon_target} was edited inside the markers; the reconciler will raise a proposal, nothing is overwritten`)
}
if (checked) O(`${checked} checked-out repos carry a parseable canon block`)

// report
for (const m of ok) console.log(`ok    ${m}`)
for (const m of warn) console.log(`warn  ${m}`)
for (const m of fail) console.error(`FAIL  ${m}`)
if (fail.length) { console.error(`\n${fail.length} failure(s).`); process.exit(1) }
console.log(`\nSURFACES VALID: ${ok.length} checks passed, ${warn.length} warning(s).`)
