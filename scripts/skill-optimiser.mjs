#!/usr/bin/env node
/**
 * The skill optimiser: propose a skill edit and prove, on cases the proposer
 * never saw, that it is better. Or say plainly that it is not proven.
 *
 * It is run by hand. No workflow calls it. It never edits skills/: a candidate
 * the gate accepts becomes a change package under changes/ (ignored by git),
 * which the existing guard, judge panel and Krish decide on.
 *
 *   node scripts/skill-optimiser.mjs split --skill <name> [--seed <text>] [--out <dir>]
 *       Build the seeded train / validation / held-out split and its manifest.
 *       Refuses a skill with too few cases and says how many it needs.
 *
 *   node scripts/skill-optimiser.mjs gate --skill <name> --candidate <file> --scorer frozen --recordings <file>
 *       Compare a candidate text you already have with the current skill on held-out.
 *
 *   node scripts/skill-optimiser.mjs run --skill <name> --optimiser mock|gepa|skillopt
 *            --max-metric-calls <n> --max-proposals <n>
 *            --scorer frozen --recordings <file>
 *          | --scorer judged --allow-model-calls --budget-cap-usd <n> [--per-batch-usd <n>] [--model <m>]
 *            [--candidates <file.json>]          mock only: the texts it may choose from
 *            [--python <path>] [--reflection-cmd-file <json array in a file>] [--skillopt-config <yaml>]
 *            [--work-dir <dir outside the repository>]
 *            [--propose --regression-case <file.json>]
 *
 *   node scripts/skill-optimiser.mjs score-batch --session <file>
 *       Internal: the Python runners score through this, so the cap and the seal hold.
 *
 * Paid work needs three things typed on the command line, every time: the judged
 * scorer, --allow-model-calls and --budget-cap-usd. There is no default for a
 * cap and no environment variable that supplies one.
 *
 * Exit 0 accepted (or a split written), 1 rejected, 3 not proven or not measured,
 * 2 refused or failed.
 */

import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gate } from './skill-optimiser/gate.mjs'
import { optimiserFor } from './skill-optimiser/optimisers.mjs'
import { boundedEdit, runPipeline } from './skill-optimiser/pipeline.mjs'
import { writeProposal } from './skill-optimiser/propose.mjs'
import { frozenReplayScorer, judgedScorer, ledger, sealedScorer } from './skill-optimiser/scorers.mjs'
import { buildTaskSet, writeTaskSet } from './skill-optimiser/task-set.mjs'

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
const whole = (args, key) => { const n = Number(need(args, key)); if (!Number.isInteger(n) || n < 1) throw new Error(`--${key} must be a whole number above zero`); return n }

/** The scorer a command line asked for, and the session a child process needs to build the same one. */
function scorerFrom(args, { skill, book }) {
  const kind = need(args, 'scorer')
  if (kind === 'frozen') {
    const recordings = resolve(need(args, 'recordings'))
    return { scorer: frozenReplayScorer(recordings), session: { scorer: 'frozen', recordings }, heldOutUsd: 0 }
  }
  if (kind === 'judged') {
    if (!args['allow-model-calls']) throw new Error('the judged scorer is paid: it needs --allow-model-calls')
    const perBatchUsd = Number(args['per-batch-usd'] ?? 1)
    const options = { skill, perBatchUsd, model: args.model || 'sonnet', effort: args.effort || 'medium', pwshPath: args.pwsh || 'pwsh', claudePath: args.claude || null }
    return { scorer: judgedScorer({ ...options, allowModelCalls: true, book }), session: { scorer: 'judged', allow_model_calls: true, ...options }, heldOutUsd: 6 * perBatchUsd }
  }
  throw new Error(`unknown scorer ${kind}: frozen or judged`)
}

async function main(argv) {
  const args = parse(argv)
  const command = args._[0]

  if (command === 'score-batch') {
    const session = JSON.parse(readFileSync(need(args, 'session'), 'utf8'))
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

  const skill = need(args, 'skill')
  const taskSet = buildTaskSet(skill, { root: HARNESS, seed: args.seed || 'harness-skill-optimiser-v1' })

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
    const capUsd = args['budget-cap-usd'] === undefined ? null : Number(args['budget-cap-usd'])
    const book = ledger(join(mkdtempSync(join(tmpdir(), 'skill-optimiser-')), 'ledger.json'), { capUsd })
    const { scorer } = scorerFrom(args, { skill, book })
    const bounds = boundedEdit(skillText, candidateText)
    let verdict
    if (!bounds.ok) verdict = { verdict: 'rejected', reasons: bounds.problems.map((p) => `outside the edit bounds: ${p}`) }
    else {
      const held = taskSet.split.held_out
      const baseline = (await scorer.score({ skillText, cases: held })).results
      const baselineRepeat = scorer.deterministic ? null : (await scorer.score({ skillText, cases: held })).results
      const candidate = (await scorer.score({ skillText: candidateText, cases: held })).results
      verdict = gate({ heldOut: held, baseline, candidate, baselineRepeat, deterministic: scorer.deterministic, seed: taskSet.manifest.manifest_sha256 })
    }
    const output = { skill, scorer: scorer.name, manifest_sha256: taskSet.manifest.manifest_sha256, gate: verdict, spent: book.read() }
    if (args.propose && verdict.verdict === 'accepted') output.proposal = writeProposal({ skill, currentText: skillText, candidateText, verdict, manifest: taskSet.manifest, run: { optimiser: 'by hand', scorer: scorer.name, cost: book.read() }, regressionCase: args['regression-case'] ? JSON.parse(readFileSync(args['regression-case'], 'utf8')) : null })
    console.log(JSON.stringify(output, null, 2))
    return EXIT[verdict.verdict] ?? 2
  }

  if (command === 'run') {
    const kind = need(args, 'optimiser')
    const budget = { maxMetricCalls: whole(args, 'max-metric-calls'), maxProposals: whole(args, 'max-proposals') }
    const paid = args.scorer === 'judged'
    const capUsd = paid ? Number(need(args, 'budget-cap-usd')) : null
    if (paid && !(capUsd > 0)) throw new Error('--budget-cap-usd must be above zero')
    const external = kind !== 'mock'
    const workDir = external ? resolve(args['work-dir'] || mkdtempSync(join(tmpdir(), `skill-optimiser-${skill}-`))) : null
    const book = ledger(join(workDir || mkdtempSync(join(tmpdir(), 'skill-optimiser-')), 'ledger.json'), { maxMetricCalls: budget.maxMetricCalls, capUsd })
    const { scorer, session, heldOutUsd } = scorerFrom(args, { skill, book })
    // The held-out comparison is paid for out of the same cap, so its worst case is kept back from the optimiser.
    if (paid && capUsd <= heldOutUsd) throw new Error(`the cap of ${capUsd} US dollars does not cover the held-out comparison alone (${heldOutUsd} at worst); nothing would be left for the optimiser`)
    if (paid) budget.capUsd = capUsd - heldOutUsd
    const runnerArgs = []
    if (args['reflection-cmd-file']) runnerArgs.push('--reflection-cmd', JSON.stringify(JSON.parse(readFileSync(args['reflection-cmd-file'], 'utf8'))))
    if (args['skillopt-config']) runnerArgs.push('--config', resolve(args['skillopt-config']))
    const optimiser = optimiserFor(kind, kind === 'mock'
      ? { candidates: args.candidates ? JSON.parse(readFileSync(args.candidates, 'utf8')) : [] }
      : { pythonPath: args.python || 'python3', runnerArgs })
    const { report, candidateText } = await runPipeline({ taskSet, skillText, optimiser, scorer, budget, book, workDir, scorerSession: { ...session, skill }, seed: taskSet.manifest.manifest_sha256 })
    if (workDir) { writeFileSync(join(workDir, 'candidate.md'), candidateText); writeFileSync(join(workDir, 'report.json'), JSON.stringify(report, null, 2) + '\n'); report.work_dir = workDir }
    if (args.propose && report.gate.verdict === 'accepted') report.proposal = writeProposal({ skill, currentText: skillText, candidateText, verdict: report.gate, manifest: taskSet.manifest, run: { optimiser: report.optimiser, pin: report.pin, scorer: report.scorer, budget, cost: report.spent }, regressionCase: args['regression-case'] ? JSON.parse(readFileSync(args['regression-case'], 'utf8')) : null })
    console.log(JSON.stringify(report, null, 2))
    return EXIT[report.gate.verdict] ?? 2
  }

  throw new Error('usage: skill-optimiser.mjs split|gate|run|score-batch (read the header of this file)')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code }, (error) => {
    console.error(JSON.stringify({ status: 'refused', reason: error.code || error.name || 'error', detail: error.message }))
    process.exitCode = 2
  })
}
