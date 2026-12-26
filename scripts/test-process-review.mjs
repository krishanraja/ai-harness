#!/usr/bin/env node
/**
 * The process review proposes only policy edits, only when the scoreboard says
 * something is wrong, and is silent when it is healthy.
 */

import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { conditions, decided, diagnose, heldLine, ownRequests, review, setPolicyValue, typeOfBranch, writePackage } from './process-review.mjs'
import { basisOf, renderBody } from './open-changes.mjs'
import { REOPEN_AT, changeHistory, holding, requestOf } from './lib/change-memory.mjs'
import { checkPackage } from './change-guard.mjs'
import { loadBudget } from './context-budget.mjs'
import { parseYaml } from './lib/yaml.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}

// The tuned values are pinned here, never read live: a proposal this review
// writes changes exactly those values in contract/learning-policy.yaml, and a
// test that read them live failed on every such proposal's own branch (#339,
// #365, #402). Everything else in the policy is still the real file.
const TUNED = { 'thresholds.ordinary': 3, 'consolidation.slots': 1, decision_budget: 3, disabled_types: [] }
const root = mkdtempSync(join(tmpdir(), 'process-review-root-'))
mkdirSync(join(root, 'contract'))
const live = readFileSync(join(HARNESS, 'contract/learning-policy.yaml'), 'utf8')
const text = Object.entries(TUNED).reduce((t, [path, value]) => setPolicyValue(t, path, value), live)
writeFileSync(join(root, 'contract/learning-policy.yaml'), text)
const policy = parseYaml(text)
const today = '2026-11-15'
const ev = (pr, type, event, at = '2026-11-01T00:00:00Z') => [{ kind: 'change', pr, event: 'opened', branch: `harness/change-2026-10-25-${type}-x${pr}`, at: '2026-10-25T00:00:00Z' }, { kind: 'change', pr, event, branch: `harness/change-2026-10-25-${type}-x${pr}`, at }]

test('typeOfBranch reads hyphenated types', typeOfBranch('harness/change-2026-10-25-ruling-cluster-agents-act') === 'ruling-cluster' && typeOfBranch('harness/change-2026-10-25-pattern-x') === 'pattern')
test('silent with no evidence', diagnose({ policy, today }) === null)
test('silent when acceptance is healthy', diagnose({ proposals: [...ev(1, 'pattern', 'merged'), ...ev(2, 'friction', 'merged'), ...ev(3, 'pattern', 'closed'), ...ev(4, 'consolidation', 'merged')], policy, today }) === null)

const low = diagnose({ proposals: [...ev(1, 'pattern', 'closed'), ...ev(2, 'friction', 'expired'), ...ev(3, 'pattern', 'closed'), ...ev(4, 'consolidation', 'merged')], policy, today })
test('low acceptance raises the ordinary threshold by one', low && low.edit.path === 'thresholds.ordinary' && low.edit.to === Number(policy.thresholds.ordinary) + 1)

const dead = diagnose({ proposals: [...ev(1, 'friction', 'closed', '2026-10-20T00:00:00Z'), ...ev(2, 'friction', 'expired', '2026-10-15T00:00:00Z'), ...ev(3, 'friction', 'closed', '2026-10-10T00:00:00Z'), ...ev(5, 'pattern', 'merged', '2026-09-20T00:00:00Z'), ...ev(6, 'pattern', 'merged', '2026-09-21T00:00:00Z')], policy, today })
test('a type that never earns a merge is retired', dead && dead.edit.path === 'disabled_types' && dead.edit.to.includes('friction'))

const drift = diagnose({ scoreboard: [{ week: '2026-W45', always_on_delta: 120 }, { week: '2026-W46', always_on_delta: 40 }], policy, today })
test('two weeks of always-on growth keep a second consolidation slot', drift && drift.edit.path === 'consolidation.slots' && drift.edit.to === 2)

// Once a proposal is accepted the policy holds the value, and the same evidence proposes nothing again.
const tuned = (path, value) => parseYaml(setPolicyValue(text, path, value))
const growth = [{ week: '2026-W45', always_on_delta: 120 }, { week: '2026-W46', always_on_delta: 40 }]
test('silent on always-on growth once the policy holds the second slot', diagnose({ scoreboard: growth, policy: tuned('consolidation.slots', 2), today }) === null)
const friction = [...ev(1, 'friction', 'closed', '2026-10-20T00:00:00Z'), ...ev(2, 'friction', 'expired', '2026-10-15T00:00:00Z'), ...ev(3, 'friction', 'closed', '2026-10-10T00:00:00Z'), ...ev(5, 'pattern', 'merged', '2026-09-20T00:00:00Z'), ...ev(6, 'pattern', 'merged', '2026-09-21T00:00:00Z')]
test('silent on a type that never merges once the policy has retired it', diagnose({ proposals: friction, policy: tuned('disabled_types', ['friction']), today }) === null)

// The four real requests, replayed. These are the rows state/scoreboard.jsonl
// and brain/proposals.jsonl held, cut to the fields the review reads. Pull
// requests 205, 339, 365 and 402 were one request opened four times.
const board = [['2026-W43', '2026-10-25', 11469], ['2026-W44', '2026-11-01', 4634], ['2026-W45', '2026-11-08', 0], ['2026-W46', '2026-11-15', 3868], ['2026-W47', '2026-11-22', 12967], ['2026-W48', '2026-11-29', 11366], ['2026-W49', '2026-12-06', 5731], ['2026-W51', '2026-12-20', 6969]]
  .map(([week, computed, always_on_delta]) => ({ week, computed, always_on_delta }))
const request = (pr, day, opened, closed, extra = {}) => {
  const branch = `harness/change-${day}-process-process-${day}`
  return [{ event: 'opened', at: opened }, ...(closed ? [{ event: 'closed', at: closed }] : [])].map((e) => ({ kind: 'change', pr, branch, ...e, ...extra }))
}
const expired145 = [{ event: 'opened', at: '2026-10-18T23:39:41Z' }, { event: 'expired', at: '2026-11-02T01:01:05Z' }].map((e) => ({ kind: 'change', pr: 145, branch: 'harness/change-2026-10-18-consolidation-one-queue-single-home', ...e }))
const real = [
  ...expired145,
  ...request(205, '2026-11-02', '2026-11-02T01:01:32Z', '2026-11-14T10:14:45Z'),
  ...request(339, '2026-11-30', '2026-11-30T02:57:08Z', '2026-12-13T04:36:35Z'),
  ...request(365, '2026-12-07', '2026-12-07T02:53:05Z', '2026-12-20T04:36:50Z'),
  ...request(402, '2026-12-21', '2026-12-21T00:43:22Z'),
]
const openings = [[205, '2026-11-02T01:01:32Z'], [339, '2026-11-30T02:57:08Z'], [365, '2026-12-07T02:53:05Z'], [402, '2026-12-21T00:43:22Z']]
const asOf = (log, at) => ({ policy, today: at.slice(0, 10), scoreboard: board.filter((r) => r.computed <= at.slice(0, 10)), proposals: log.filter((p) => p.at < at) })
// The fault first: with no memory the rule asks the same thing on all four days.
test('without memory the same request is raised on all four real days', openings.every(([, at]) => conditions(asOf(real, at))[0]?.key === 'always-on-drift'))
// A request that is not opened leaves no rows, so the replay keeps only what it opened.
const openedInReplay = []
for (const [pr, at] of openings) {
  const log = real.filter((p) => p.pr === 145 || openedInReplay.includes(p.pr))
  if (diagnose(asOf(log, at))) openedInReplay.push(pr)
}
test('replayed with memory, the first of the four opens and the second, third and fourth do not', openedInReplay.join() === '205')
test('from the log as it really stands, none of the three repeats would open either', openings.slice(1).every(([, at]) => diagnose(asOf(real, at)) === null))
const now402 = review({ policy, today: '2026-12-27', scoreboard: board, proposals: real })
test('the review names the requests that hold a repeat back', now402.propose === null && now402.held[0].by.map((b) => b.pr).join() === '205,339,365,402' && /Pull request 205 was closed without merging/.test(heldLine(now402.held[0])) && /waits for the open one/.test(heldLine(now402.held[0])))
test('the meaning of a request opened before ids were logged is recovered, with its measurement', ownRequests({ policy, scoreboard: board, proposals: real }).map((r) => `${r.pr}:${r.key}:${r.measured}`).join() === '205:always-on-drift:16103,339:always-on-drift:24333,365:always-on-drift:17097,402:always-on-drift:12700')

const refused = [...expired145, ...request(205, '2026-11-02', '2026-11-02T01:01:32Z', '2026-11-14T10:14:45Z')]
const grew = (total) => ({ policy, today: '2026-12-01', proposals: refused, scoreboard: [...board.slice(0, 2), { week: '2026-W47', computed: '2026-11-22', always_on_delta: 1 }, { week: '2026-W48', computed: '2026-11-29', always_on_delta: total - 1 }] })
test('evidence just short of twice as strong is still the refused evidence', diagnose(grew(REOPEN_AT * 16103 - 1)) === null)
test('evidence twice as strong is worth asking about once more', diagnose(grew(REOPEN_AT * 16103))?.key === 'always-on-drift')
test('a stronger case never opens beside one still waiting', diagnose({ ...grew(REOPEN_AT * 16103 * 5), proposals: refused.filter((p) => p.event !== 'closed') }) === null)
test('a request that was merged is no longer held', diagnose({ ...grew(100), proposals: [...refused.filter((p) => p.pr === 145), { ...refused[2] }, { ...refused[2], event: 'merged', at: '2026-11-14T10:14:45Z' }] })?.key === 'always-on-drift')
const refusedRetire = request(500, '2026-11-02', '2026-11-02T01:01:32Z', '2026-11-14T10:14:45Z', { candidate: 'process:retire-friction' })
const passedOver = review({ policy, today, scoreboard: board.slice(0, 2), proposals: [...friction, ...refusedRetire] })
test('a refused request does not hide a different one behind it', passedOver.held.map((h) => h.key).join() === 'retire-friction' && passedOver.propose?.key === 'always-on-drift')
const named = request(500, '2026-11-02', '2026-11-02T01:01:32Z', '2026-11-14T10:14:45Z', { candidate: 'process:always-on-drift' })
test('a request with its id on record is held even when its week cannot be measured again', diagnose({ policy, today: '2026-12-01', scoreboard: board.slice(4, 6), proposals: named }) === null)
test('the outcomes the retirement rule counts are unchanged', decided(real).map((p) => `${p.pr}:${p.event}:${p.type}`).join() === '145:expired:consolidation,205:closed:process,339:closed:process,365:closed:process')

const unknownHeld = review({ policy, today: '2026-12-01', scoreboard: [{ week: '2026-W47', computed: '2026-11-22', always_on_delta: 9e9 }, { week: '2026-W48', computed: '2026-11-29', always_on_delta: 1 }], proposals: named }).held[0]
test('a held request whose earlier size is unknown never promises to come back', /pull request 500 is not on record, so this review will not ask again by itself/.test(heldLine(unknownHeld)) && !/may be asked again/.test(heldLine(unknownHeld)))
test('a request that recorded its measurement is judged on it, with no week to measure again', diagnose({ policy, today: '2026-12-01', scoreboard: board.slice(4, 6), proposals: named.map((p) => ({ ...p, measured: 12000 })) })?.key === 'always-on-drift' && diagnose({ policy, today: '2026-12-01', scoreboard: board.slice(4, 6), proposals: named.map((p) => ({ ...p, measured: 13000 })) }) === null)

// What the opener writes is what the memory reads.
const bodyFor = (change, candidates) => renderBody({ title: 'A title', why: 'Why.', ...change }, { files: [], delta: 0, evalLines: 0 }, { date: today, expiryDays: 14, proposalPath: 'docs/proposals/x.md', basis: basisOf(change, candidates) })
const own = requestOf(bodyFor({ candidate_id: 'process:always-on-drift', type: 'process', evidence_ids: ['scoreboard-2026-W43'], measured: 16103 }))
test('the id, evidence and measurement survive from the opened pull request to the log', JSON.stringify(own) === JSON.stringify({ candidate: 'process:always-on-drift', evidence: ['scoreboard-2026-W43'], measured: 16103 }))
const cited = { candidate_id: 'friction:0123456789', type: 'friction', evidence_ids: ['a1'] }
test('a drafted request is remembered by all the evidence in the brief, not the part the model cited', requestOf(bodyFor(cited, [{ id: 'friction:0123456789', evidence_keys: ['a1', 'b2'], measured: 2 }])).evidence.join() === 'a1,b2' && requestOf(bodyFor(cited, [])).evidence.join() === 'a1')
test('a body with no candidate, or with text where an id belongs, adds nothing to the log', ['no such line', null].every((b) => !Object.keys(requestOf(b)).length) && !('evidence' in requestOf('- Candidate: `friction:0123456789` (friction)\n- Evidence ids: `some words here`, ``\n- Measurement: many')))
const steps = (...events) => changeHistory(events.map((event, i) => ({ kind: 'change', pr: 9, event, branch: 'harness/change-2026-11-01-pattern-x', at: `2026-11-0${i + 1}T00:00:00Z` })))
test('a request is held while open, closed or expired, whatever the order of its rows, and freed by a merge', [['opened'], ['opened', 'closed'], ['opened', 'expired'], ['expired', 'opened']].every((e) => holding(steps(...e), () => true).length === 1) && steps('expired', 'opened')[0].event === 'expired' && holding(steps('opened', 'merged'), () => true).length === 0)

const edited = setPolicyValue(text, 'thresholds.ordinary', 4)
test('setPolicyValue changes one line and keeps every other byte', edited.split('\n').filter((l, i) => l !== text.split('\n')[i]).length === 1 && parseYaml(edited).thresholds.ordinary === 4)
test('setPolicyValue writes an inline list', parseYaml(setPolicyValue(text, 'disabled_types', ['friction'])).disabled_types[0] === 'friction')

const dir = mkdtempSync(join(tmpdir(), 'process-review-'))
const pkg = writePackage(low, { root, dir, today })
const guard = checkPackage(pkg, { root, budget: loadBudget() })
test('the package the review writes passes the change guard', guard.ok)
test('and it touches only the policy file', guard.files.length === 1 && guard.files[0].path === 'contract/learning-policy.yaml' && readdirSync(join(pkg, 'files')).length === 1)

console.log(`\n${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
console.log('PROCESS REVIEW OK')
