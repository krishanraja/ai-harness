#!/usr/bin/env node
/**
 * The skill optimiser: propose a skill edit and prove, on cases the proposer
 * never saw, that it is better. Or say plainly that it is not proven.
 *
 * It is run by hand. No workflow calls it. It never edits skills/: a candidate
 * the gate accepts becomes a package under changes-optimiser/ (ignored by git)
 * for a person to read. It is not the steward's changes/ folder, and nothing
 * turns it into a pull request by itself.
 *
 *   node scripts/skill-optimiser.mjs split --skill <name> [--out <dir>]
 *       Build the train / validation / held-out split and its manifest. Each
 *       case's split comes from its own id, so there is no seed to choose.
 *       Refuses a skill with too few cases and says how many it needs.
 *
 *   node scripts/skill-optimiser.mjs gate --skill <name> --candidate <file> --scorer frozen --recordings <file>
 *       Compare a candidate text you already have with the current skill on held-out.
 *
 *   node scripts/skill-optimiser.mjs run --skill <name> --optimiser mock|gepa
 *            --max-metric-calls <n> --max-proposals <n>
 *            --scorer frozen --recordings <file>
 *          | --scorer judged [--per-batch-usd <n>] [--model <m>]
 *            [--candidates <file.json>]          mock only: the texts it may choose from
 *            gepa only, all required: --reflection-cmd-file <json array in a file> --per-proposal-usd <n>
 *            [--python <path>] [--work-dir <dir outside the repository>]
 *            [--allow-model-calls --budget-cap-usd <n>]
 *            [--propose --regression-case <file.json>]
 *
 *   node scripts/skill-optimiser.mjs score-batch|reflect --session <file> --session-sha256 <hash>
 *       Internal: the Python runners score and reflect through these, so the caps and the seal hold.
 *
 * Anything that can call a model needs two things typed on the command line,
 * every time: --allow-model-calls and --budget-cap-usd. That is the judged
 * scorer, and it is also any outside optimiser, because GEPA's reflection
 * command is a model call even when the scorer is the frozen one. There is no
 * default for a cap and no environment variable that supplies one. Every paid
 * call reserves its stated worst case in one ledger before it starts: two model
 * calls a scoring run, one a reflection.
 *
 * What the ledger cannot do: it reserves what the operator states a reflection
 * call may cost (--per-proposal-usd). The command itself must carry the same
 * limit, as the client's own --max-budget-usd does; this tool cannot see inside it.
 *
 * SkillOpt's trainer is refused: it calls its own model backend and has no
 * dollar cap. Meta-Harness is a design note and refuses by name.
 *
 * Exit 0 accepted (or a split written), 1 rejected, 3 not proven or not measured,
 * 2 refused or failed.
 */

import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gateRuns } from './skill-optimiser/gate.mjs'
import { optimiserFor } from './skill-optimiser/optimisers.mjs'
import { boundedEdit, heldOutRuns, runPipeline } from './skill-optimiser/pipeline.mjs'
import { writeProposal } from './skill-optimiser/propose.mjs'
import { frozenReplayScorer, judgedScorer, ledger, sealedScorer } from './skill-optimiser/scorers.mjs'
import { buildTaskSet, sha256, writeTaskSet } from './skill-optimiser/task-set.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const EXIT = { accepted: 0, rejected: 1, 'not-proven': 3, 'not-measured': 3 }

function parse(argv) {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith('--')) { out._.push(a); continue }
    const key = a.slice(2)
    if (['allow-model-calls', 'propose'].includes(key)) out[key] = true
    else { if (i + 1 >= argv.length) throw new Error(`--${key} needs a value`); out[key] = argv[++i] }
  }
  return out
}
const need = (args, key) => { if (args[key] === undefined) throw new Error(`--${key} is required`); return args[key] }
const refuse = (code, message) => Object.assign(new Error(message), { code })
const usd = (args, key) => { const n = Number(need(args, key)); if (!(Number.isFinite(n) && n > 0)) throw new Error(`--${key} must be a number of US dollars above zero`); return n }
const whole = (args, key) => { const n = Number(need(args, key)); if (!Number.isInteger(n) || n < 1) throw new Error(`--${key} must be a whole number above zero`); return n }

/**
 * The scorer a command line asked for, and the session a child process needs to build the same one.
 * heldOutUsd is the worst case of the whole held-out comparison (two runs of each text, two model
 * calls a run); candidateUsd is the part of it still to come once the current skill has been scored.
 */
function scorerFrom(args, { skill, book }) {
  const kind = need(args, 'scorer')
  if (kind === 'frozen') {
    const recordings = resolve(need(args, 'recordings'))
    return { scorer: frozenReplayScorer(recordings), session: { scorer: 'frozen', recordings }, heldOutUsd: 0, candidateUsd: 0 }
  }
  if (kind === 'judged') {
    if (!args['allow-model-calls']) throw refuse('model_calls_not_enabled', 'the judged scorer is paid: it needs --allow-model-calls')
    const perBatchUsd = Number(args['per-batch-usd'] ?? 1)
    const options = { skill, perBatchUsd, model: args.model || 'sonnet', effort: args.effort || 'medium', pwshPath: args.pwsh || 'pwsh', claudePath: args.claude || null }
    return { scorer: judgedScorer({ ...options, allowModelCalls: true, book }), session: { scorer: 'judged', ...options }, heldOutUsd: 8 * perBatchUsd, candidateUsd: 4 * perBatchUsd }
  }
  throw new Error(`unknown scorer ${kind}: frozen or judged`)
}

/** A session file is the parent's: a child process may read it and may not have changed it. */
function sealedSession(args) {
  const text = readFileSync(need(args, 'session'), 'utf8')
  if (sha256(text) !== need(args, 'session-sha256')) throw refuse('session_changed', 'the session file does not match the hash the parent gave; its caps and open cases cannot be trusted')
  return JSON.parse(text)
}

async function main(argv) {
  const args = parse(argv)
  const command = args._[0]

  if (command === 'score-batch') {
    const session = sealedSession(args)
    const book = ledger(session.ledger, session.caps)
    const inner = session.scorer === 'frozen' ? frozenReplayScorer(session.recordings)
      : judgedScorer({ skill: session.skill, allowModelCalls: session.allow_model_calls === true, book, perBatchUsd: session.perBatchUsd, model: session.model, effort: session.effort, pwshPath: session.pwshPath, claudePath: session.claudePath })
    const scorer = sealedScorer(inner, { allowedIds: session.allowed_case_ids, book })
    const request = JSON.parse(readFileSync(0, 'utf8'))
    const groups = new Map()
    request.pairs.forEach((pair, index) => { if (!groups.has(pair.candidate)) groups.set(pair.candidate, []); groups.get(pair.candidate).push({ index, example: pair.example }) })
    const results = new Array(request.pairs.length)
    for (const [candidate, rows] of groups) {
      const scored = await scorer.score({ skillText: candidate, cases: rows.map((r) => r.example) })
      rows.forEach((row, i) => { results[row.index] = scored.results[i] })
    }
    process.stdout.write(JSON.stringify({ results }))
    return 0
  }

  if (command === 'reflect') {
    // One proposal from the operator's model command: prompt on stdin, reply on stdout.
    // Counted and paid for in the ledger before the command is started.
    const session = sealedSession(args)
    if (session.allow_model_calls !== true) throw refuse('model_calls_not_enabled', 'a reflection call is a paid model call; the run was not started with --allow-model-calls')
    const cmd = session.reflection_cmd
    if (!Array.isArray(cmd) || !cmd.length) throw refuse('reflection_missing', 'the session names no reflection command')
    if (!(session.per_proposal_usd > 0)) throw refuse('per_proposal_budget_invalid', 'the session states no amount for a reflection call')
    const book = ledger(session.ledger, session.caps)
    const prompt = readFileSync(0, 'utf8')
    book.takeReflection(session.per_proposal_usd)
    const done = spawnSync(cmd[0], cmd.slice(1), { input: prompt, encoding: 'utf8', maxBuffer: 1 << 26, timeout: 900000 })
    if (done.error || done.status !== 0) throw refuse('reflection_failed', `the reflection command failed${done.error ? `: ${done.error.code || done.error.message}` : ` with exit ${done.status}`}`)
    process.stdout.write(done.stdout)
    return 0
  }

  if (args.seed !== undefined) throw refuse('seed_not_accepted', 'there is no --seed: a case\'s split comes from its own id, so that a case shown to an optimiser once can never turn up in held-out, and so that no one can re-deal after a "not proven"')
  const skill = need(args, 'skill')
  // split may read its cases from another folder (--cases-root), so a test can show the refusal of a thin suite without
  // depending on which live suite is still thin. Every command that scores or proposes reads this repository only.
  const casesRoot = command === 'split' && args['cases-root'] !== undefined ? resolve(args['cases-root']) : HARNESS
  const taskSet = buildTaskSet(skill, { root: casesRoot })

  if (command === 'split') {
    const out = resolve(args.out || join(HARNESS, 'work', 'skill-optimiser', skill))
    const paths = writeTaskSet(taskSet, out)
    const m = taskSet.manifest
    console.log(JSON.stringify({ skill, written: paths, judgeable_cases: m.judgeable_cases, excluded: m.excluded.length, counts: Object.fromEntries(Object.entries(m.splits).map(([k, v]) => [k, v.count])), sha256: Object.fromEntries(Object.entries(m.splits).map(([k, v]) => [k, v.sha256])), manifest_sha256: m.manifest_sha256 }, null, 2))
    return 0
  }

  const skillText = readFileSync(join(HARNESS, 'skills', skill, 'SKILL.md'), 'utf8')

  if (command === 'gate') {
    const candidateText = readFileSync(need(args, 'candidate'), 'utf8')
    const judged = args.scorer === 'judged'
    if (judged && !args['allow-model-calls']) throw refuse('model_calls_not_enabled', 'the judged scorer is paid: it needs --allow-model-calls')
    const capUsd = judged ? usd(args, 'budget-cap-usd') : null
    const book = ledger(join(mkdtempSync(join(tmpdir(), 'skill-optimiser-')), 'ledger.json'), { capUsd })
    const { scorer, heldOutUsd } = scorerFrom(args, { skill, book })
    if (judged && capUsd < heldOutUsd) throw refuse('budget_cap_too_small', `the cap of ${capUsd} US dollars does not cover the held-out comparison (${heldOutUsd} at worst: two runs of each text)`)
    const bounds = boundedEdit(skillText, candidateText)
    let verdict
    if (!bounds.ok) verdict = { verdict: 'rejected', reasons: bounds.problems.map((p) => `outside the edit bounds: ${p}`) }
    else {
      const held = taskSet.split.held_out
      const baselineRuns = await heldOutRuns(scorer, skillText, held)
      const candidateRuns = await heldOutRuns(scorer, candidateText, held)
      verdict = gateRuns({ heldOut: held, baselineRuns, candidateRuns, deterministic: scorer.deterministic, seed: taskSet.manifest.manifest_sha256 })
    }
    const output = { skill, scorer: scorer.name, manifest_sha256: taskSet.manifest.manifest_sha256, gate: verdict, spent: book.read() }
    if (args.propose && verdict.verdict === 'accepted') output.proposal = writeProposal({ skill, currentText: skillText, candidateText, verdict, manifest: taskSet.manifest, run: { optimiser: 'by hand', scorer: scorer.name, cost: book.read() }, regressionCase: args['regression-case'] ? JSON.parse(readFileSync(args['regression-case'], 'utf8')) : null })
    console.log(JSON.stringify(output, null, 2))
    return EXIT[verdict.verdict] ?? 2
  }

  if (command === 'run') {
    const kind = need(args, 'optimiser')
    // Refusals that need no model come first, before the current skill is scored and paid for.
    if (kind === 'skillopt') throw refuse('skillopt_uncapped', 'the SkillOpt trainer calls its own model backend with the operator\'s provider settings and has no dollar cap, so this tool does not start it. Giving it a run is Krish\'s decision and needs a cap first.')
    if (kind === 'meta-harness') throw refuse('not_available', 'meta-harness is a design note only. See docs/harness/skill-optimiser.md, "Meta-Harness".')
    if (!['mock', 'gepa'].includes(kind)) throw refuse('optimiser_unknown', `unknown optimiser ${kind}: mock or gepa`)
    const budget = { maxMetricCalls: whole(args, 'max-metric-calls'), maxProposals: whole(args, 'max-proposals') }
    const external = kind !== 'mock'
    const judged = args.scorer === 'judged'
    // An outside optimiser's reflection command is a model call whatever the scorer is.
    const paid = judged || external
    if (paid && !args['allow-model-calls']) throw refuse('model_calls_not_enabled', `${external ? `the ${kind} optimiser calls a model to propose each edit` : 'the judged scorer is paid'}: it needs --allow-model-calls and --budget-cap-usd`)
    const capUsd = paid ? usd(args, 'budget-cap-usd') : null
    let reflection = null
    if (external) {
      const cmd = JSON.parse(readFileSync(need(args, 'reflection-cmd-file'), 'utf8'))
      reflection = { cmd, perProposalUsd: usd(args, 'per-proposal-usd') }
    }
    const workDir = external ? resolve(args['work-dir'] || mkdtempSync(join(tmpdir(), `skill-optimiser-${skill}-`))) : null
    // The ledger and the session are the parent's: a private folder, never the optimiser's working folder.
    const stateDir = mkdtempSync(join(tmpdir(), 'skill-optimiser-state-'))
    const book = ledger(join(stateDir, 'ledger.json'), { maxMetricCalls: budget.maxMetricCalls, maxProposals: budget.maxProposals, capUsd })
    const { scorer, session, heldOutUsd, candidateUsd } = scorerFrom(args, { skill, book })
    if (paid) {
      // The held-out comparison and every reflection call come out of the same cap; scoring gets the rest.
      const reflectionUsd = reflection ? budget.maxProposals * reflection.perProposalUsd : 0
      if (capUsd <= heldOutUsd + reflectionUsd) throw refuse('budget_cap_too_small', `the cap of ${capUsd} US dollars does not cover the held-out comparison (${heldOutUsd} at worst) and ${budget.maxProposals} reflection call(s) (${reflectionUsd} at worst); nothing would be left for the optimiser to score with`)
      // The current skill's runs are already in the ledger when the optimiser starts; the candidate's are kept back.
      budget.capUsd = capUsd - candidateUsd
    }
    const optimiser = optimiserFor(kind, kind === 'mock'
      ? { candidates: args.candidates ? JSON.parse(readFileSync(args.candidates, 'utf8')) : [] }
      : { pythonPath: args.python || 'python3', reflection })
    const { report, candidateText } = await runPipeline({ taskSet, skillText, optimiser, scorer, budget, book, workDir, scorerSession: { ...session, skill, allow_model_calls: paid, state_dir: stateDir }, seed: taskSet.manifest.manifest_sha256 })
    if (workDir) { writeFileSync(join(workDir, 'candidate.md'), candidateText); writeFileSync(join(workDir, 'report.json'), JSON.stringify(report, null, 2) + '\n'); report.work_dir = workDir }
    if (args.propose && report.gate.verdict === 'accepted') report.proposal = writeProposal({ skill, currentText: skillText, candidateText, verdict: report.gate, manifest: taskSet.manifest, run: { optimiser: report.optimiser, pin: report.pin, scorer: report.scorer, budget, cost: report.spent }, regressionCase: args['regression-case'] ? JSON.parse(readFileSync(args['regression-case'], 'utf8')) : null })
    console.log(JSON.stringify(report, null, 2))
    return EXIT[report.gate.verdict] ?? 2
  }

  throw new Error('usage: skill-optimiser.mjs split|gate|run (read the header of this file)')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code }, (error) => {
    console.error(JSON.stringify({ status: 'refused', reason: error.code || error.name || 'error', detail: error.message }))
    process.exitCode = 2
  })
}
