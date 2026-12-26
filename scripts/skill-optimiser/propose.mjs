/**
 * The output: a package for a person to read, never an edit.
 *
 * A candidate the gate accepted is written in the shape scripts/change-guard.mjs
 * checks, so the guard's bounds can be run on it:
 *
 *   changes-optimiser/<slug>/change.json                       what and why
 *   changes-optimiser/<slug>/files/skills/<skill>/SKILL.md     the full candidate text
 *   changes-optimiser/<slug>/files/evals/<suite>.jsonl         the suite plus one regression case
 *   changes-optimiser/<slug>/optimiser-report.json             scores, split manifest, cost, pins
 *   changes-optimiser/<slug>/candidate.diff                    the diff a person reads
 *
 * It is NOT written to changes/, the weekly steward's folder. A package there is
 * opened by scripts/open-changes.mjs as a pull request that says "Opened by the
 * weekly harness steward" for a candidate with ledger ids. An optimiser run is
 * neither, so it gets its own ignored folder and an honest type, `optimiser`,
 * with an optimiser run id and no ledger id. The guard does not know that type
 * and says so; that one refusal is expected and is reported apart from any
 * other. Whether optimiser packages get a route into the steward's flow, with
 * wording of their own, is Krish's decision. Until then a person carries an
 * accepted candidate forward by hand.
 *
 * Nothing here touches skills/, opens a branch or a pull request, or calls a model.
 *
 * The guard asks every canon change for a new case that would catch a
 * regression. An optimiser cannot be trusted to write its own exam, so that case
 * is written by a person or a session and passed in with --regression-case.
 * Without it the package is still written, the guard refuses it, and this says so.
 * The new case's split comes from its own id, like every other: it moves no
 * existing case.
 */

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkPackage } from '../change-guard.mjs'
import { sha256 } from './task-set.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../../..')

export class ProposeRefused extends Error {
  constructor(code, message) { super(message || code); this.name = 'ProposeRefused'; this.code = code }
}

function unifiedDiff(before, after, label) {
  const dir = mkdtempSync(join(tmpdir(), 'skill-optimiser-diff-'))
  try {
    writeFileSync(join(dir, 'current'), before)
    writeFileSync(join(dir, 'candidate'), after)
    try { return execFileSync('git', ['diff', '--no-index', '--no-color', '--unified=3', 'current', 'candidate'], { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 24 }) }
    catch (error) { if (error.status === 1 && typeof error.stdout === 'string') return error.stdout.replace(/ a\/current| b\/candidate/g, (m) => `${m.slice(0, 3)}${label}`); throw error }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

export function slugFor(skill, candidateText) {
  return `optimiser-${skill}`.slice(0, 42) + `-${sha256(candidateText).slice(0, 8)}`
}

/**
 * @param verdict         the gate's whole result; anything but accepted is refused
 * @param regressionCase  one behaviour case object written by a person or session, or null
 * @param run             { optimiser, pin, scorer, cost, budget, train } for the report
 */
export function writeProposal({ skill, currentText, candidateText, verdict, manifest, run = {}, regressionCase = null, outRoot = join(HARNESS, 'changes-optimiser'), root = HARNESS }) {
  if (verdict?.verdict !== 'accepted') throw new ProposeRefused('gate_not_passed', `the gate said ${verdict?.verdict || 'nothing'}; only an accepted candidate becomes a proposal`)
  if (candidateText === currentText) throw new ProposeRefused('no_change', 'the candidate is the current text')
  const skillPath = `skills/${skill}/SKILL.md`
  if (readFileSync(join(root, skillPath), 'utf8') !== currentText) throw new ProposeRefused('source_moved', `${skillPath} changed since it was scored; score it again`)
  const slug = slugFor(skill, candidateText)
  const dir = join(outRoot, slug)
  if (existsSync(dir)) throw new ProposeRefused('output_collision', `${dir} already exists`)

  const files = { [skillPath]: candidateText }
  if (regressionCase) {
    if (typeof regressionCase.id !== 'string' || typeof regressionCase.scenario !== 'string' || !Array.isArray(regressionCase.must) || !regressionCase.must.length) throw new ProposeRefused('regression_case_invalid', 'the regression case needs an id, a scenario and a must list')
    const evalPath = manifest.source.path
    const before = readFileSync(join(root, evalPath), 'utf8')
    if (sha256(before) !== manifest.source.sha256) throw new ProposeRefused('source_moved', `${evalPath} changed since the split was built`)
    if (before.includes(`"id":"${regressionCase.id}"`)) throw new ProposeRefused('regression_case_invalid', `case id ${regressionCase.id} already exists`)
    const row = manifest.source.shared_file ? { ...regressionCase, skill } : regressionCase
    files[evalPath] = `${before.replace(/\n?$/, '\n')}${JSON.stringify(row)}\n`
  }

  const pct = (n, d) => `${n} of ${d}`
  const change = {
    slug,
    type: 'optimiser',
    opened_by: 'the skill optimiser, run by hand; not the weekly steward',
    candidate_id: `optimiser-run:${manifest.manifest_sha256.slice(0, 16)}:${sha256(candidateText).slice(0, 10)}`,
    title: `Optimiser candidate for ${skill}: better on held-out cases`,
    why: `A ${run.optimiser || 'optimiser'} run proposed this text. On ${verdict.held_out_cases} held-out behaviour cases no optimiser saw, the current skill passed ${pct(verdict.baseline_passed, verdict.held_out_cases)} and the candidate ${pct(verdict.candidate_passed, verdict.held_out_cases)}: ${verdict.wins} won, ${verdict.losses} lost, paired bootstrap interval ${verdict.interval[0].toFixed(3)} to ${verdict.interval[1].toFixed(3)}, sign test p ${verdict.sign_test_p.toFixed(4)}.${verdict.runs?.pairings > 1 ? ` Those are the weakest of ${verdict.runs.pairings} pairings of two runs a side, all of which passed.` : ''} Scorer: ${run.scorer || 'unknown'}.`,
    evidence_ids: [`optimiser-run:${manifest.manifest_sha256.slice(0, 16)}`],
    alternative_explanations: 'The held-out set is small, so a real effect and a lucky split can look alike. One scoring run answers every case in one context, so a whole run can score high or low together; two runs a side reduce that and do not remove it. The scorer is a model judging a plan, which is not the work itself. The optimiser saw the train and validation cases, so those no longer count as unseen for this skill.',
    if_wrong: `Work done with ${skill} gets worse in a way these cases do not cover; Krish notices on real work, and the next canary or correction shows it.`,
    validation: regressionCase ? `The appended case ${regressionCase.id} and the held-out comparison in optimiser-report.json, whose split is fixed by the manifest hash.` : 'The held-out comparison in optimiser-report.json. No regression case was supplied, so the change guard refuses this package until one is.',
    rollback: 'Revert the pull request; the previous SKILL.md returns and the next release carries it.',
  }
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'change.json'), JSON.stringify(change, null, 2) + '\n')
  for (const [path, content] of Object.entries(files)) { mkdirSync(dirname(join(dir, 'files', path)), { recursive: true }); writeFileSync(join(dir, 'files', path), content) }
  writeFileSync(join(dir, 'candidate.diff'), unifiedDiff(currentText, candidateText, skillPath))
  writeFileSync(join(dir, 'optimiser-report.json'), JSON.stringify({
    schema_version: 1,
    skill,
    current_sha256: sha256(currentText),
    candidate_sha256: sha256(candidateText),
    gate: verdict,
    split_manifest: manifest,
    run,
    cases_no_longer_unseen: [...manifest.splits.train.ids, ...manifest.splits.validation.ids],
    decides: 'the judge panel and Krish; this file approves nothing',
  }, null, 2) + '\n')
  const guard = checkPackage(dir, { root })
  // The guard knows the steward's types only. That one refusal is expected; anything else is a real problem.
  const typeProblem = `unknown type ${change.type}`
  const otherProblems = guard.problems.filter((p) => p !== typeProblem)
  return {
    dir, slug,
    steward_ready: false,
    next: 'a person reads the package; it is not in changes/ and scripts/open-changes.mjs will not pick it up',
    guard: { ok: guard.ok, bounds_ok: otherProblems.length === 0, problems: guard.problems, other_problems: otherProblems, changedLines: guard.changedLines ?? null, evalLines: guard.evalLines ?? null },
  }
}
