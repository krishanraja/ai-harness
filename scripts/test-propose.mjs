#!/usr/bin/env node
/**
 * The weekly brief stays short enough to act on, and the scoreboard counts what
 * it says it counts. Fixture trees only.
 */

import { copyFileSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildCandidates, normaliseRulings, renderBrief, eligibility, classifyScope, loadPolicy, cluster, words, tasteKey } from './propose.mjs'
import { repeatedCorrectionRate, changeOutcomes, isoWeek, appendPlan, computeScoreboard } from './scoreboard.mjs'
import { testLearningEvidence } from './test-learning-evidence.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}

// A proposal must never acquire authority just because it appeared in a brief.
testLearningEvidence()
const policy = loadPolicy()
const root = mkdtempSync(join(tmpdir(), 'propose-test-'))
for (const d of ['contract', 'brain', 'skills/krish-voice', 'skills/krish-principles', 'state/observations']) mkdirSync(join(root, d), { recursive: true })
copyFileSync(join(HARNESS, 'contract/learning-policy.yaml'), join(root, 'contract/learning-policy.yaml'))
writeFileSync(join(root, 'contract/context-budget.yaml'), 'files:\n  - skills/krish-principles/SKILL.md\n')
writeFileSync(join(root, 'skills/krish-principles/SKILL.md'), '---\nname: krish-principles\ndescription: "x"\n---\n\nEvery output ends in a move that the reader can take immediately without asking anything.\n')
writeFileSync(join(root, 'skills/krish-voice/SKILL.md'), '---\nname: krish-voice\ndescription: "y"\n---\n\nEvery output ends in a move that the reader can take immediately without asking anything.\n')
writeFileSync(join(root, 'brain/rules.yaml'), 'schema_version: 1\ncontract_rules: []\nskill_sections: []\n')
writeFileSync(join(root, 'brain/usage.jsonl'), '')

const row = (o) => ({ id: Math.random().toString(16).slice(2, 18), seen_at: '2026-10-13', dated: '2026-10-13', author: null, url: null, ...o })
const rows = [
  // A product ruling, once: stays local.
  row({ source: 'commit', repo: 'content-engine', class: 'ruling', quote: 'the Wednesday board items are chalked automatically for every published piece of the week.' }),
  // An agent-behaviour ruling: counts for the canon.
  row({ source: 'commit', repo: 'control-center', class: 'ruling', quote: 'once he has given the goal, agents do every reversible step without asking him again.' }),
  // A short task approval: never the canon.
  row({ source: 'commit', repo: 'control-center', class: 'ruling', quote: 'Love it, build it and merge everything' }),
  row({ source: 'commit', repo: 'content-engine', class: 'ruling', dated: '2026-10-11', quote: 'Love it, build it and merge everything' }),
  // The same agent ruling quoted again in a second commit: one candidate, not two.
  row({ source: 'commit', repo: 'control-center', class: 'ruling', quote: 'once he has given the goal, agents do every reversible step without asking him again.' }),
  // Already ruled in an ai-harness commit: carried.
  row({ source: 'commit', repo: 'ai-harness', class: 'ruling', dated: '2026-10-01', seen_at: '2026-10-01', quote: 'the mindmake repository stays out of the canon rollout and must not be reopened nightly by the reconciler.' }),
  row({ source: 'commit', repo: 'control-center', class: 'ruling', quote: 'the mindmake repository stays out of the canon rollout and must not be reopened nightly by the reconciler at all.' }),
  // A high-severity single lesson from real work.
  row({ source: 'harness-inbox', repo: 'ai-harness', class: 'successful_pattern', severity: 'high', quote: '[codex] a one-item production canary exposed an N+1 lookup that synthetic tests could not reveal; include a bounded live canary before scaling.' }),
  // A single low-severity failure stays below the bar.
  row({ source: 'harness-inbox', repo: 'ai-harness', class: 'failure', severity: 'low', quote: '[codex] a lint step was slow on a cold cache and timed out once during a long session.' }),
]
writeFileSync(join(root, 'state/observations/2026-10.jsonl'), rows.map((r) => JSON.stringify(r)).join('\n') + '\n')
writeFileSync(join(root, 'state/observations/standing.json'), JSON.stringify({
  'freshness:video-engine': { klass: 'freshness', subject: 'video-engine', first_seen: '2026-10-10', open: true },
  'freshness:old': { klass: 'freshness', subject: 'old', first_seen: '2026-08-01', open: true },
  'heartbeat:x': { klass: 'heartbeat', subject: 'x', first_seen: '2026-10-01', open: true, reopened: '2026-10-12' },
}))

const result = buildCandidates({ root, rows, policy, today: '2026-10-14', cutoff: '2026-10-07' })
const scoped=buildCandidates({root,policy,today:'2026-10-14',cutoff:'2026-10-07',rows:[
 row({id:'episode-one',schema_version:2,repo:'content-engine',class:'failure',severity:'high',quote:'An experimental change underperformed under one bounded test condition.',episode:{conditions:['Content workflow.']}}),
 row({id:'episode-two',schema_version:2,repo:'AEO-Engine',class:'failure',severity:'high',quote:'An experimental change underperformed under one bounded test condition.',episode:{conditions:['Research workflow.']}}),
 row({id:'episode-unknown',schema_version:2,repo:null,class:'failure',severity:'high',quote:'An experimental change underperformed under one bounded test condition.'})
]})
test('lexically similar scoped episodes remain separate repository candidates with conditions',scoped.repositoryCandidates.length===2&&scoped.repositoryCandidates.every(c=>c.evidence.length===1&&c.evidence[0].episode.conditions.length===1)&&!scoped.chosen.some(c=>c.evidence.some(e=>e.id.startsWith('episode-'))))
test('an unattributed episode cannot become a global proposal',scoped.below['unknown-scope']===1)
const ids = result.chosen.map((c) => c.type)
// The same evidence, after Krish left its change request unmerged.
const refusedId = result.chosen.find((c) => c.type === 'ruling-cluster').id
const answered = (event) => [{ kind: 'change', pr: 7, branch: 'harness/change-2026-10-13-ruling-cluster-x', event: 'opened', at: '2026-10-13T00:00:00Z', candidate: refusedId, evidence: result.chosen.find((c) => c.id === refusedId).evidence_keys, measured: 1 }, { kind: 'change', pr: 7, branch: 'harness/change-2026-10-13-ruling-cluster-x', event, at: '2026-10-13T12:00:00Z' }]
writeFileSync(join(root, 'brain/proposals.jsonl'), answered('expired').map((r) => JSON.stringify(r)).join('\n') + '\n')
const afterNo = buildCandidates({ root, rows, policy, today: '2026-10-14', cutoff: '2026-10-07' })
test('a candidate refused on this evidence is counted and not offered again', afterNo.held === 1 && !afterNo.chosen.some((c) => c.id === refusedId) && /closed without merging, and the evidence behind them has not doubled since: 1\./.test(renderBrief(afterNo, { today: '2026-10-14', cutoff: '2026-10-07' })))
const moreRows = [...rows, row({ source: 'commit', repo: 'control-center', class: 'ruling', dated: '2026-10-12', quote: 'once he has given the goal, agents do every reversible step without asking him again, in any repository.' })]
const afterNew = buildCandidates({ root, rows: moreRows, policy, today: '2026-10-14', cutoff: '2026-10-07' })
test('the same candidate with one more ruling behind it is offered', afterNew.held === 0 && afterNew.chosen.some((c) => /reversible step/.test(c.evidence[0].quote)))
writeFileSync(join(root, 'brain/proposals.jsonl'), '')

// The brief reads one week at a time, so a refused pattern comes back with other
// rows and another id. It is remembered by what it is about.
const on = (day, id, o) => row({ id, seen_at: day, dated: day, repo: 'ai-harness', ...o })
const week = (theRows, cutoff, today, log = [], extra = {}) => buildCandidates({ root, rows: theRows, policy: { ...policy, brief_top: 50, ...extra }, today, cutoff, proposals: log })
const asked = (c, day, ...events) => [{ event: 'opened', at: `${day}T01:00:00Z`, candidate: c.id, evidence: c.evidence_keys, measured: c.measured }, ...events].map((e) => ({ kind: 'change', pr: 50, branch: `harness/change-${day}-${c.type}-x`, ...e }))
const no = { event: 'closed', at: '2026-12-20T02:00:00Z' }
const said = (day, i) => on(day, `said-${i}`, { class: 'correction', quote: `The picture was never opened on a phone before the work was called finished, occasion ${i}.` })
const six = ['14', '15', '16', '17', '18', '19'].map((d, i) => said(`2026-12-${d}`, i))
const first = week(six, '2026-12-13', '2026-12-20').chosen.find((c) => c.type === 'correction-cluster')
const smaller = week(six, '2026-12-15', '2026-12-22')
const smallerOne = smaller.chosen.find((c) => c.type === 'correction-cluster')
test('the fault: a cluster that only lost a row has a new id', first.measured === 6 && smallerOne.measured === 5 && smallerOne.id !== first.id)
const heldWith = (theRows, cutoff, today, log, type) => { const r = week(theRows, cutoff, today, log); return r.held === 1 && !r.chosen.some((c) => c.type === type) }
test('a refused cluster that only lost a row is held', heldWith(six, '2026-12-15', '2026-12-22', asked(first, '2026-12-20', no), 'correction-cluster'))
const more = (n) => [...six, ...Array.from({ length: n }, (_, i) => said(`2026-12-${21 + i}`, 10 + i))]
test('five new corrections after six refused ones are still held', heldWith(more(5), '2026-12-20', '2026-12-27', asked(first, '2026-12-20', no), 'correction-cluster'))
test('six new corrections after six refused ones are offered, also when no old row is left in the week', week(more(6), '2026-12-20', '2026-12-27', asked(first, '2026-12-20', no)).chosen.some((c) => c.type === 'correction-cluster'))
test('corrections spread over several weeks add up', week(more(6), '2026-12-25', '2027-01-01', asked(first, '2026-12-20', no)).chosen.some((c) => c.type === 'correction-cluster' && c.measured === 2))
test('a stronger case waits while the earlier request is open, and a merge frees it', heldWith(more(6), '2026-12-20', '2026-12-27', asked(first, '2026-12-20'), 'correction-cluster') && week(six, '2026-12-15', '2026-12-22', asked(first, '2026-12-20', { ...no, event: 'merged' })).held === 0)
test('a request about something else holds nothing', week([...six, on('2026-12-01', 'other', { class: 'correction', quote: 'The weekly letter used invented numbers and never read the source table.' })], '2026-12-15', '2026-12-22', asked({ id: 'correction-cluster:0123456789', type: 'correction-cluster', evidence_keys: ['other'], measured: 1 }, '2026-12-02', no)).held === 0)

// What the machinery reports is new rows every week, so a full week of them is not news.
const waits = (from, n, tag) => Array.from({ length: n }, (_, i) => on(`2026-12-${String(from + (i % 6)).padStart(2, '0')}`, `${tag}-${i}`, { class: 'waiting', repo: `repo-${i}`, quote: `Waiting on Krish: approve the nightly publisher key for project number ${i}.` }))
const one = waits(7, 5, 'a')
const refusedWait = week(one, '2026-12-06', '2026-12-13').chosen.find((c) => c.type === 'friction')
test('the same friction with every row replaced is held', heldWith([...one, ...waits(14, 9, 'b')], '2026-12-14', '2026-12-21', asked(refusedWait, '2026-12-13', no), 'friction'))
test('friction twice the size of what was refused is offered', week([...one, ...waits(14, 10, 'b')], '2026-12-14', '2026-12-21', asked(refusedWait, '2026-12-13', no)).chosen.some((c) => c.type === 'friction'))

// A suggested rule for one repository that Krish closed stays closed, in that repository only.
const limit = (day, id, repo = 'content-engine') => on(day, id, { class: 'ruling', source: 'commit', repo, quote: `the Wednesday board items are chalked automatically for every published piece, ${id}.` })
const ownRules = (theRows, log) => week(theRows, '2026-12-13', '2026-12-20', log).repositoryCandidates
const once = [limit('2026-12-14', 'limit-one')]
const suggestion = ownRules(once)[0]
const suggested = (...events) => asked(suggestion, '2026-12-15', ...events).map((e) => ({ ...e, kind: 'repository-learning' }))
const declined = suggested({ ...no, at: '2026-12-16T00:00:00Z' })
test('a suggested rule for one repository is offered once', suggestion?.id.startsWith('repository:') && suggestion.evidence_keys.join() === 'limit-one' && suggestion.measured === 1)
test('one that Krish closed is held and counted', ownRules(once, declined).length === 0 && week(once, '2026-12-13', '2026-12-20', declined).held === 1)
test('one still open is not drafted a second time', ownRules(once, suggested()).length === 0)
test('it is offered again when he says the same thing again', ownRules([...once, limit('2026-12-17', 'limit-two')], declined).length === 1)
test('the same words in another repository are a question of their own', ownRules([limit('2026-12-10', 'limit-one'), limit('2026-12-14', 'limit-else', 'AEO-Engine')], declined).map((c) => c.repository).join() === 'AEO-Engine')
test('a refused change request holds no suggested rule', ownRules(once, declined.map((e) => ({ ...e, kind: 'change' }))).length === 1)

// Taste-ledger rows share one sentence, so words must never join two of them.
const slugRow = (day, slug) => on(day, `taste-${slug}-${day}`, { class: 'correction', evidence: `inbox:taste-ledger:${day}:one:${slug}`, quote: `[github-actions] Krish gave the same correction (${slug}) again this week. Related: krish-voice.` })
const slugRows = [slugRow('2026-12-07', 'tone.plain'), slugRow('2026-12-07', 'layout.wide'), slugRow('2026-12-14', 'tone.plain'), slugRow('2026-12-14', 'layout.wide')]
const twoRefused = asked({ id: 'correction-cluster:0123456789', type: 'correction-cluster', evidence_keys: ['taste-tone.plain-2026-12-07', 'taste-gone'], measured: 2 }, '2026-12-08', { ...no, at: '2026-12-09T00:00:00Z' })
const tasteWeek = week(slugRows, '2026-12-13', '2026-12-20', twoRefused)
test('a refused taste repeat holds its own slug and no other', tasteWeek.held === 1 && tasteWeek.chosen.filter((c) => c.type === 'correction-cluster').map((c) => c.evidence_keys[0]).join() === 'taste-layout.wide-2026-12-14')

// A standing finding is one finding, whichever audit row reports it.
const openedOn = (first_seen, extra = {}) => writeFileSync(join(root, 'state/observations/standing.json'), JSON.stringify({ 'freshness:video-engine': { klass: 'freshness', subject: 'video-engine', first_seen, open: true, ...extra } }))
const standingWas = readFileSync(join(root, 'state/observations/standing.json'), 'utf8')
const audit = (day) => on(day, `audit-${day}`, { class: 'audit', quote: 'video-engine: due.' })
openedOn('2026-11-01')
const finding = week([audit('2026-11-01')], '2026-10-27', '2026-11-03').chosen.find((c) => c.type === 'standing-condition')
const findingLog = asked(finding, '2026-11-03', { ...no, at: '2026-11-10T00:00:00Z' })
const later = [audit('2026-11-01'), audit('2026-11-28')]
test('a refused standing finding is held at its next reminder, under a new audit row', finding.evidence_keys.join() === 'freshness:video-engine' && heldWith(later, '2026-11-24', '2026-12-01', findingLog, 'standing-condition') && week(later, '2026-11-24', '2026-12-01').chosen.some((c) => c.type === 'standing-condition'))
test('it is asked again once it has stood twice as long', week(later, '2026-12-20', '2026-12-27', findingLog).chosen.some((c) => c.type === 'standing-condition'))
openedOn('2026-11-01', { reopened: '2026-12-20' })
const reopenedLog = asked({ id: 'ineffective-change:0123456789', type: 'ineffective-change', evidence_keys: ['freshness:video-engine'], measured: 28 }, '2026-12-01', no)
test('a finding that closed and came back since the refusal is offered', week(later, '2026-12-19', '2026-12-26', reopenedLog).chosen.some((c) => c.type === 'ineffective-change'))
writeFileSync(join(root, 'state/observations/standing.json'), standingWas)
const duplicate = result.chosen.find((c) => c.type === 'consolidation')
test('a duplicated sentence is named by its content and stays refused', /^dup-[0-9a-f]{10}$/.test(duplicate.evidence_keys[0]) && heldWith([], '2026-12-13', '2026-12-20', asked(duplicate, '2026-12-01', no), 'consolidation'))

const agent = result.chosen.filter((c) => c.type === 'ruling-cluster' && /reversible step/.test(c.evidence[0].quote))
test('a cross-cutting agent ruling is a candidate, once', agent.length === 1)
test('a one-product ruling stays local and is only counted', result.local['content-engine'] >= 1 && !result.chosen.some((c) => /Wednesday board/.test(c.evidence[0].quote)))
const twinQuote = 'every skill keeps one behaviour case for each correction he has given it.'
const glued = normaliseRulings([row({ class: 'ruling', ruling_key: 'aaaaaaaaaaaaaaaa', quote: `${twinQuote} Specialists-called: none` }), row({ class: 'ruling', ruling_key: 'bbbbbbbbbbbbbbbb', quote: `${twinQuote} Red-first: not needed, documentation only.` })], [])
test('one ruling stored under two trailers is counted once, in its own words', glued.length === 1 && glued[0].quote === twinQuote)
test('a short task approval never reaches the canon', !result.chosen.some((c) => /merge everything/.test(c.evidence[0].quote)))
test('a ruling already made in an ai-harness commit is carried, not re-proposed', result.carried >= 1 && !result.chosen.some((c) => /mindmake repository/.test(c.evidence[0].quote)))
test('a high-severity single lesson qualifies under the override', result.chosen.some((c) => c.type === 'pattern'))
test('a single low-severity failure stays below the bar', result.below.friction >= 1)
test('a standing finding that opened this week appears', result.chosen.some((c) => c.type === 'standing-condition' && /video-engine/.test(c.title)))
test('a standing finding open for 74 days is not raised again this week', !result.chosen.some((c) => /: old$/.test(c.title)))
test('a reopened finding reads as an ineffective change, first in line', result.chosen[0].type === 'ineffective-change')
test('one consolidation slot is kept when a duplicate exists', ids.filter((t) => t === 'consolidation').length === 1)
test('candidate ids are unique', new Set(result.chosen.map((c) => c.id)).size === result.chosen.length)
test('the brief shows at most brief_top candidates', result.chosen.length <= Number(policy.brief_top))
const brief = renderBrief(result, { today: '2026-10-14', cutoff: '2026-10-07', all: false })
test('every quote is rendered as a blockquote, so it can never be re-read as a ruling line', brief.split('\n').filter((l) => /Ruling \(Krish/.test(l)).every((l) => l.trim().startsWith('>')))
test('a week with nothing earned keeps the line the workflow looks for',
  renderBrief({ chosen: [], restCounts: {}, local: {}, below: {}, windowRows: [] }, { today: 'x', cutoff: 'y', all: false }).includes('## Nothing was earned this week'))

const c3 = { rows: [{ class: 'failure' }, { class: 'failure' }, { class: 'failure' }] }
test('three ordinary observations are eligible', eligibility(c3, policy).eligible)
test('two ordinary observations are not', !eligibility({ rows: [{ class: 'failure' }, { class: 'failure' }] }, policy).eligible)
const localCluster = cluster([{ class: 'ruling', repo: 'content-engine', dated: '2026-10-13', quote: 'the cover image for every Monday piece uses the brand palette and a single bold headline.' }], 0.35)[0]
test('classifyScope keeps a product rule local', classifyScope(localCluster, policy, { skills: [], rules: [], carried: [] }) === 'local')

// scoreboard
const corrections = [
  { class: 'correction', dated: '2026-10-01', seen_at: '2026-10-01', quote: 'never report a green check as an outcome without reading the actual body of the response' },
  { class: 'correction', dated: '2026-10-09', seen_at: '2026-10-09', quote: 'never report a green check as an outcome without reading the actual response body' },
  { class: 'correction', dated: '2026-10-09', seen_at: '2026-10-09', quote: 'always put the exclusion clause first in a long skill description so truncation keeps it' },
]
const rc = repeatedCorrectionRate(corrections, { today: '2026-10-14' })
test('the same correction given on two days counts as repeated', rc.repeated === 1 && rc.clusters === 2 && rc.rate === 0.5)
const asOf = '2026-10-14'
const delayed = [{ ...corrections[0] }, { ...corrections[1], seen_at: '2026-10-12' }]
test('an in-window repeat counts when it arrives after close and remains absent before arrival',
  repeatedCorrectionRate(delayed, { today: '2026-10-11', asOf }).rate === 1 &&
  repeatedCorrectionRate(delayed, { today: '2026-10-11' }).rate === 0)
test('late intake of an older pair cannot pull it inside the window',
  repeatedCorrectionRate(delayed.map((r) => ({ ...r, dated: r.dated.replace('-10-', '-09-') })), { today: asOf }).rate === null)
const replay = (date) => ({ ...corrections[0], dated: date, seen_at: date })
test('the 28-day window does not borrow tomorrow or count a 29th day', repeatedCorrectionRate([
  corrections[0], replay('2026-09-16'), replay('2026-10-15'),
], { today: asOf }).rate === 0)
const score = () => computeScoreboard({ root, today: asOf, rows: corrections })
const unread = score()
test('direct corrections alone do not certify a 28-day rate', unread.repeated_correction_rate === null && unread.correction_coverage?.status === 'unmeasured')
test('the trend stops at the last closed Sunday, including on Sunday itself', unread.correction_coverage?.through === '2026-10-11' &&
  computeScoreboard({ root, today: '2026-10-11', rows: corrections }).correction_coverage?.through === '2026-10-04')
mkdirSync(join(root, 'state/canaries'))
writeFileSync(join(root, 'state/skill-registry.yaml'), [
  'latest_approved_release:', '  release_id: v2026.10.13.1', 'surface_deployments:',
  '  codex-current:', '    release_id: v2026.10.13.1', '    evidence:', '      - state/canaries/v2026.10.13.1-codex-current.json',
  '  claude-code-user:', '    release_id: v2026.10.12.1',
  '  cursor-primary:', '    release_id: v2026.10.13.1',
].join('\n'))
writeFileSync(join(root, 'state/canaries/v2026.10.12.1-codex-current.json'), JSON.stringify({ surface: 'codex-current', verdict: 'passed', results: [{ outcome: 'fired' }] }))
const latest = join(root, 'state/canaries/v2026.10.13.1-codex-current.json')
writeFileSync(latest, '{"private": PRIVATE_SENTINEL}')
const damaged = score()
test('a broken current canary cannot revive a past pass', damaged.canary_pass_rate === null && damaged.canary_coverage?.surfaces?.['codex-current'] === 'invalid' && !JSON.stringify(damaged).includes('PRIVATE_SENTINEL'))
test('manual and stale clients keep separate statuses', damaged.canary_coverage?.manual === 1 && damaged.canary_coverage?.stale === 1)
writeFileSync(latest, JSON.stringify({ surface: 'codex-current', verdict: 'passed', results: [{ outcome: 'unreachable' }] }))
test('cached verdict text never certifies a behavioural pass', score().canary_pass_rate === null)
const history = join(root, 'state/scoreboard.jsonl')
const historyRejected = (contents) => {
  writeFileSync(history, contents)
  try { score(); return false }
  catch (error) { return /scoreboard.*history/i.test(error.message) && !error.message.includes('PRIVATE_SENTINEL') }
}
const saved = JSON.stringify(unread) + '\n'
test('a damaged history blocks a new score without exposing its contents', historyRejected(saved + '{"private": PRIVATE_SENTINEL}\n'))
test('duplicate rows and mismatched weeks block a new score', historyRejected(saved + saved) && historyRejected(saved.replace('2026-W42', '2026-W41')))
writeFileSync(history, saved)
test('restoring a single, dated row allows scoring again', score().week === '2026-W42')
const outcomes = changeOutcomes([
  { kind: 'change', pr: 1, event: 'opened' }, { kind: 'change', pr: 1, event: 'merged', hours_to_decision: 10 },
  { kind: 'change', pr: 2, event: 'opened' }, { kind: 'change', pr: 2, event: 'expired', hours_to_decision: 336 },
  { kind: 'change', pr: 3, event: 'opened' },
  { kind: 'proposals', pr: 99, event: 'opened' },
])
test('change acceptance counts merged over decided, ignoring proposal documents', outcomes.acceptance === 0.5 && outcomes.open === 1 && outcomes.opened === 3)
test('median hours to decision', outcomes.median_hours_to_decision === 173)
test('ISO weeks roll over on Monday', isoWeek('2026-10-18') === '2026-W42' && isoWeek('2026-10-19') === '2026-W43')
// The real case of 13 and 14 December 2026: the Sunday run started on Monday at 09:08 UTC, said "not Sunday, nothing
// appended", and the scoreboard never got 2026-W50.
test('Sunday writes its own week', appendPlan(['2026-W49'], '2026-12-13').as_of === '2026-12-13')
test('a late Sunday run on Monday writes the week just closed, measured as of that Sunday', appendPlan(['2026-W49'], '2026-12-14').as_of === '2026-12-13')
test('Monday with the week already recorded writes nothing', appendPlan(['2026-W49', '2026-W50'], '2026-12-14').action === 'skip')
test('later in the week a missing row is a warning annotation, never a quiet skip', /^::warning .*no row for 2026-W50/.test(appendPlan(['2026-W49'], '2026-12-19').message))
test('a recorded Sunday is never written twice', appendPlan(['2026-W50'], '2026-12-13').action === 'skip')
test('words() ignores stop words and short tokens', !words('the and of it').size)
const tasteRow = (venture, slug, skill) => ({ class: 'correction', evidence: `inbox:taste-ledger:2026-11-02:${venture}:${slug}`, dated: '2026-11-02', quote: `[github-actions] Krish gave the same correction (${slug}) in 3 pieces of evidence in the week of 2026-11-02 (venture ${venture}), counted by the taste ledger. Related: ${skill}.` })
test('a taste repeat is keyed by slug and owning skill, not venture; the reading marker has no key',
  tasteKey(tasteRow('heartside', 'production.polished_finish', 'krish-design')) === tasteKey(tasteRow('publication', 'production.polished_finish', 'krish-design'))
  && tasteKey(tasteRow('heartside', 'voice.no_hype', 'krish-voice')) !== tasteKey(tasteRow('heartside', 'production.polished_finish', 'krish-design'))
  && tasteKey({ evidence: 'inbox:taste-ledger:2026-11-02:reading' }) === null && tasteKey({ evidence: 'inbox:e-1' }) === null)

console.log(`\n${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
console.log('PROPOSE OK')
