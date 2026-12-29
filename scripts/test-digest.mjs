#!/usr/bin/env node
/**
 * The digest stays silent unless only Krish can act, speaks at most once a week,
 * and asks at most the decision budget. Housekeeping marks a change ready only
 * when it was measured. No network: the board call is stubbed.
 */

import { buildDigest, weeksAsked, boardItem, confirmBoard, writeDigest, pendingDigest, lastSent, deliverPending, verifyPublishedPending } from './digest.mjs'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { decide, silentClocks, silentBlocker, blockedClocks, blockedBlocker, PC_REPAIR } from './steward-housekeeping.mjs'
import { waitingBlocker } from './merge-bot-prs.mjs'
import { loadPolicy } from './propose.mjs'

let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}

const policy = loadPolicy()
const ask = (n = '') => ({ kind: 'review', only_you: 'permission', title: `A thing only you can do${n}`, detail: 'Do it.' })

test('a week with nothing blocked is silent', buildDigest({ today: '2026-10-14', policy }) === null)
const one = buildDigest({ blockers: [ask()], today: '2026-10-14', policy })
test('one thing only Krish can do produces one decision', one && one.decisions.length === 1 && one.decisions[0].title === ask().title)
const correctionLine = (overrides = {}) => buildDigest({
  blockers: [ask()], today: '2026-10-14', policy,
  scoreboard: { week: '2026-W41', computed: '2026-10-11', correction_coverage: { status: 'measured', through: '2026-10-04' }, repeated_correction_rate: 0, ...overrides },
}).md.split('\n').find((line) => line.includes('Repeated corrections'))
test('a covered zero reaches the digest with its actual cutoff', /0%.*2026-10-04/.test(correctionLine()))
test('an unsupported, stale, future or malformed rate stays unmeasured in the digest', [
  { correction_coverage: undefined }, { correction_coverage: { status: 'unmeasured' } },
  { correction_coverage: { status: 'measured', through: '2026-10-11' } },
  { computed: '2026-10-04', week: '2026-W40' }, { computed: '2026-10-15', week: '2026-W42' },
  { repeated_correction_rate: -1 }, { repeated_correction_rate: null }, { repeated_correction_rate: 'PRIVATE_SENTINEL' },
].every((overrides) => /not measured/.test(correctionLine(overrides)) && !/PRIVATE_SENTINEL/.test(correctionLine(overrides))))
test('a second run in the same ISO week is silent', buildDigest({ blockers: [ask()], today: '2026-10-16', policy, lastSent: { week: one.week } }) === null)
test('the next week speaks again', buildDigest({ blockers: [ask()], today: '2026-10-20', policy, lastSent: { week: one.week } }) !== null)
const many = buildDigest({ blockers: [1, 2, 3, 4, 5].map((n) => ask(` ${n}`)), today: '2026-10-14', policy })
test('never more than the decision budget', many.decisions.length === Number(policy.decision_budget))
const blocked = buildDigest({ blockers: [{ kind: 'credential', only_you: 'credential', title: 'Replace the judge panel key', detail: 'x' }], today: '2026-10-14', policy })
test('a blocker alone speaks, as a credential ask', blocked && blocked.only_you === 'credential' && /judge panel key/i.test(blocked.title))

// A finished pull request merges itself, so the digest never offers one to Krish. Only one the label keep holds is his
// (Ruling, Krish, 2026-12-28; docs/proposals/2026-12-28-everything-merges-itself.md).
const pull = (o = {}) => ({ repo: 'heartside', number: 65, title: 'Fix things', url: 'https://github.com/krishanraja/heartside/pull/65', kind: 'person', age_days: 3, draft: false, mergeable: 'clean', failing: [], pending: false, label: null, ...o })
const changeRequest = pull({ repo: 'ai-harness', number: 130, title: 'Change request: change 130', url: 'https://github.com/krishanraja/ai-harness/pull/130', kind: 'session' })
const conflicting = pull({ mergeable: 'dirty' }), kept = pull({ number: 66, url: 'https://github.com/krishanraja/heartside/pull/66', label: 'keep' })
/** The digest as housekeeping builds it: the item for what the label holds, and the whole list. */
const digestOf = (waiting, blockers = []) => buildDigest({ blockers: [...blockers, waitingBlocker(waiting)].filter(Boolean), waiting, today: '2026-10-14', policy })
test('a week whose only open pull request conflicts asks Krish nothing', digestOf([conflicting]) === null)
test('nor does one that is red, still checking, or held by another label', digestOf([pull({ failing: ['CI'] }), pull({ pending: true }), pull({ label: 'wip' }), pull({ label: 'do-not-merge' })]) === null)
test('a finished change request is never offered to Krish to merge', digestOf([changeRequest]) === null)
test('a change request handed over the old way is not offered either', buildDigest({ ready: [{ number: 130, title: changeRequest.title, html_url: changeRequest.url, created_at: '2026-10-12T00:00:00Z', head: { ref: 'harness/change-130', sha: 'b'.repeat(40) } }], today: '2026-10-14', policy }) === null)
const held = digestOf([conflicting, changeRequest, kept])
test('a pull request the label keep holds is one item, which names the label', held.decisions.length === 1 && held.decisions[0].kind === 'review' && held.title === 'Harness: 1 pull request is held by the label keep' && /The label `keep` stops a pull request from merging itself/.test(held.decisions[0].detail))
test('the item is about that pull request alone', held.decisions[0].detail.includes('[heartside#66](https://github.com/krishanraja/heartside/pull/66)') && !/#65|#130/.test(held.decisions[0].detail))
const beside = digestOf([conflicting, changeRequest, pull({ number: 67, label: 'wip' })], [ask()])
test('a digest that speaks for another reason lists the open ones and asks nothing about them', beside.decisions.length === 1 && beside.decisions[0].title === ask().title && beside.md.includes('## Pull requests still open') && beside.md.includes('- [heartside#65](https://github.com/krishanraja/heartside/pull/65) Fix things, open for 3 days: it conflicts with the main branch.') && beside.md.includes('Change request: change 130, open for 3 days: no check on it failed.') && beside.md.includes('the label `wip` holds it'))
test('no digest asks him to merge anything', [held, beside].every((d) => !/merge or close|your merge/i.test(d.md + d.title) && d.decisions.every((x) => x.kind !== 'merge' && !('head_sha' in x))))
test('a digest with nothing open has no such section', !one.md.includes('Pull requests still open'))
test('housekeeping hands the digest the whole list and no change requests to offer', (() => { const text = readFileSync('scripts/steward-housekeeping.mjs', 'utf8'); return text.includes('buildDigest({ blockers, waiting, scoreboard,') && !/\bready\.push\(/.test(text) })())
test('the digest never carries an em dash', !(many.md + blocked.md + held.md + beside.md).includes('\u2014'))

const item = boardItem(one, { date: '2026-10-14' })
test('the board item passes the Control Center gate shape', item.lane === 'on_you' && item.closes_on === 'his_word' && /^https:\/\//.test(item.link) && item.only_you === 'permission' && /^[a-z0-9][a-z0-9-]{1,79}$/.test(item.id))

const board = (items, status = 200) => async (_url, init) => {
  if (init?.method !== 'GET') throw new Error('the harness never writes the board')
  return new Response(JSON.stringify({ ok: true, items }), { status })
}
let seen = null
const r = await confirmBoard(item, { key: 'fixture-key', fetchImpl: async (url, init) => { seen = { url, init }; return board([item])(url, init) } })
test('delivery is confirmed by a bearer read of the board, never a write', r.sent && r.readback && seen.init.method === 'GET' && seen.init.headers.authorization === 'Bearer fixture-key' && seen.url.endsWith('/api/workbench'))
test('with no key delivery cannot be confirmed and says why', (await confirmBoard(item, { key: '' })).sent === false)
const waiting = await confirmBoard(item, { key: 'k', fetchImpl: board([]) })
test('an item Control Center has not written yet is awaited, not an error', waiting.sent === false && waiting.awaiting === true)
const closed = await confirmBoard(item, { key: 'k', fetchImpl: board([{ ...item, lane: 'done' }]) })
test('an item Krish already cleared is closed by him', closed.sent === false && closed.closed === true)
for (const [label, response] of [
  ['a success page instead of JSON', new Response('<html>secret fixture</html>')],
  ['a body without an items list', new Response('{"ok":true}')],
  ['a failed read', new Response('nope', { status: 500 })],
]) {
  let refused = false
  try { await confirmBoard(item, { key: 'fixture-key', fetchImpl: async () => response }) } catch { refused = true }
  test(`${label} never proves delivery`, refused)
}
let mismatchRefused = false
try { await confirmBoard(item, { key: 'fixture-key', fetchImpl: board([{ ...item, area: 'wrong' }]) }) } catch { mismatchRefused = true }
test('readback checks every item-owned field', mismatchRefused)
const digestRoot = mkdtempSync(join(tmpdir(), 'harness-digest-'))
try {
  writeDigest(one, digestRoot)
  const pending = pendingDigest(digestRoot)
  test('preparation is pending and never a sent receipt', pending.delivery.status === 'pending' && lastSent(digestRoot) === null)
  let boardCalls = 0
  try { await deliverPending({ root: digestRoot, verifyDurable: async () => false, key: 'fixture-key', fetchImpl: async () => { boardCalls++; return new Response('{}') } }) } catch {}
  test('an uncommitted pending item cannot be sent', boardCalls === 0 && pendingDigest(digestRoot).delivery.status === 'pending')
  const publishedFetch = async () => new Response(JSON.stringify({ encoding: 'base64', content: Buffer.from(JSON.stringify(pending)).toString('base64') }))
  test('durability requires authoritative main readback of the exact pending payload', await verifyPublishedPending(pending, { token: 'fixture-key', fetchImpl: publishedFetch }))
  let durableMismatch = false
  try { await verifyPublishedPending({ ...pending, date: 'wrong' }, { token: 'fixture-key', fetchImpl: publishedFetch }) } catch { durableMismatch = true }
  test('a different main payload cannot authorize delivery', durableMismatch)
  const before = await deliverPending({ root: digestRoot, verifyDurable: async () => true, key: 'fixture-key', fetchImpl: board([]) })
  test('until Control Center writes it the exact durable pending item waits', before.awaiting === true && JSON.stringify(pendingDigest(digestRoot)) === JSON.stringify(pending) && lastSent(digestRoot) === null)
  await deliverPending({ root: digestRoot, verifyDurable: async () => true, key: 'fixture-key', fetchImpl: board([pending.delivery.item]) })
  test('once it is on the board, verified delivery is recorded', pendingDigest(digestRoot) === null && lastSent(digestRoot).delivery.readback === true)
  const repeat = await deliverPending({ root: digestRoot, verifyDurable: async () => { throw new Error('must not run') } })
  test('delivered item is not confirmed twice', repeat.reason === 'no_pending_digest')
  writeDigest(one, digestRoot)
  await deliverPending({ root: digestRoot, verifyDurable: async () => true, key: 'fixture-key', fetchImpl: board([{ ...pendingDigest(digestRoot).delivery.item, lane: 'done' }]) })
  test('an owner-closed item stays closed', lastSent(digestRoot).delivery.status === 'closed-by-owner' && pendingDigest(digestRoot) === null)
  const workflow = readFileSync('.github/workflows/harness-steward.yml', 'utf8')
  test('workflow commits pending state before the only delivery step', workflow.indexOf('name: Commit the digest') < workflow.indexOf('node scripts/digest.mjs --deliver-pending'))
  test('housekeeping has no immediate delivery path', !readFileSync('scripts/steward-housekeeping.mjs', 'utf8').includes('deliverPending'))
} finally { rmSync(digestRoot, { recursive: true, force: true }) }

// an ask nobody answers
const pcAsk = { kind: 'machine', title: 'Your PC cannot install the latest release', detail: 'Paste this line.' }
const keyAsk = { kind: 'credential', title: 'Replace the judge panel key', detail: 'Replace it.' }
const pullsAsk = { kind: 'review', title: '4 pull requests are held by the label keep', detail: 'x#1' }
const week = (...asks) => ['# Harness digest', '', ...asks.map((a, i) => `${i + 1}. **${a.title}.** ${a.detail}`)].join('\n')
test('weeks asked counts this digest and stops at the first one without the ask', weeksAsked(pcAsk.title, [week(pcAsk), week(keyAsk, pcAsk), week(keyAsk), week(pcAsk)]) === 3 && weeksAsked(pcAsk.title, []) === 1)
const third = buildDigest({ blockers: [pullsAsk, keyAsk, pcAsk], today: '2026-10-19', policy, past: [week(pcAsk), week(pcAsk)] })
test('one action asked three weeks running leads the digest, with the weeks and the command', third.decisions[0].title === pcAsk.title && /^1\. \*\*Your PC cannot install the latest release\.\*\* Do this one first: it has been asked 3 weeks running\. Paste this line\.$/m.test(third.md))
test('the board title says how long it has waited', third.title === 'Harness: your pc cannot install the latest release, asked 3 weeks running')
test('everything else keeps its order', third.decisions.slice(1).map((d) => d.title).join('|') === `${pullsAsk.title}|${keyAsk.title}`)
const second = buildDigest({ blockers: [pullsAsk, pcAsk], today: '2026-10-19', policy, past: [week(pcAsk)] })
test('two weeks is not yet a lead', second.decisions[0].title === pullsAsk.title && !second.md.includes('weeks running'))
const list = buildDigest({ blockers: [pullsAsk], today: '2026-10-19', policy, past: [week(pullsAsk), week(pullsAsk), week(pullsAsk)] })
test('a list of different things is never called one repeated ask', !list.md.includes('weeks running'))
test('the longest wait leads when two have waited', buildDigest({ blockers: [keyAsk, pcAsk], today: '2026-10-19', policy, past: [week(keyAsk, pcAsk), week(keyAsk, pcAsk), week(pcAsk)] }).decisions[0].title === pcAsk.title)
test('housekeeping hands the digest its own history', readFileSync('scripts/steward-housekeeping.mjs', 'utf8').includes('past: pastDigests()'))

// housekeeping
const today = '2026-10-20'
const green = { statuses: { 'harness/judge': 'success' }, runs: [{ name: 'validate', status: 'completed', conclusion: 'success' }, { name: 'judge', status: 'completed', conclusion: 'success' }] }
const change = (o) => ({ number: 140, draft: true, created_at: '2026-10-18T21:40:00Z', head: { ref: 'harness/change-2026-10-18-pattern-close-on-a-move', sha: 'abc' }, ...o })
test('an open proposal document is closed as superseded', decide({ head: { ref: 'harness/proposals-2026-09-28' }, created_at: '2026-09-28T00:00:00Z' }, null, { today, expiryDays: 14 }).action === 'close')
test('a measured, green draft is marked ready', decide(change(), green, { today, expiryDays: 14 }).action === 'mark-ready')
test('an unmeasured draft stays draft and becomes a blocker after a day', (() => { const d = decide(change(), { ...green, statuses: { 'harness/judge': 'error' } }, { today, expiryDays: 14 }); return d.action === 'none' && d.blocker === 'judge-unmeasured' })())
test('a draft with a running check waits', decide(change(), { ...green, runs: [{ name: 'validate', status: 'in_progress', conclusion: null }] }, { today, expiryDays: 14 }).action === 'none')
test('a draft with a failed check is never marked ready', decide(change(), { ...green, runs: [{ name: 'validate', status: 'completed', conclusion: 'failure' }] }, { today, expiryDays: 14 }).action === 'none')
test('a change request past expiry closes', decide(change({ created_at: '2026-10-01T00:00:00Z' }), green, { today, expiryDays: 14 }).action === 'close')
test('a pull request that is not the steward\'s is left alone', decide({ head: { ref: 'feature/x' }, created_at: '2026-10-01T00:00:00Z' }, null, { today, expiryDays: 14 }).action === 'none')
const scoped=change({head:{ref:'harness/repository-learning-example',sha:'c'.repeat(40)}})
test('a measured repository learning proposal is marked ready as a change request is', decide(scoped, green, { today, expiryDays: 14 }).action === 'mark-ready')
test('and it is never offered to Krish either', digestOf([pull({ repo: 'ai-harness', number: 7, title: 'Review operating knowledge for heartside', kind: 'session' })]) === null)

const hb = { 'harness-sync-lorimer': { last_run: '2026-10-06T21:44:07Z', status: 'ok' }, 'harness-sync-surface': { last_run: '2026-10-06T21:55:19Z' }, 'openclaw-vps': { last_run: '2026-09-19T09:05:09Z', retiring: '2026-09-20' } }
const silent = silentClocks(hb, { now: new Date('2026-10-15T08:00:00Z'), limits: { 'harness-sync-lorimer': 3, 'openclaw-vps': 3 } })
test('a PC sync silent nine days is caught; a retiring clock and an unwatched one are not', silent.length === 1 && silent[0].clock === 'harness-sync-lorimer' && silent[0].since === '2026-10-06' && silent[0].days === 8)
test('a clock that beat yesterday is not silent', silentClocks(hb, { now: new Date('2026-10-07T09:00:00Z'), limits: { 'harness-sync-lorimer': 3 } }).length === 0)
const sb = silentBlocker(silent)
test('the silent-PC blocker names the clock, the date and the one-line fix', sb.title === 'Your PC stopped checking in' && sb.detail.includes('2026-10-06') && sb.detail.includes(PC_REPAIR) && silentBlocker([]) === null)
test('the silent-PC blocker reaches the digest', buildDigest({ blockers: [sb], today: '2026-10-15', policy }).decisions[0].title === 'Your PC stopped checking in')

// A PC that runs every night but cannot install (LORIMER, 2026-10-16).
const once = { 'harness-sync-lorimer': { last_run: '2026-10-16T07:45:36Z', status: 'blocked', release: 'v2026.10.15.2' } }
test('one blocked run stays quiet, however long ago it was (the PC may simply be off)', blockedClocks(once, { limits: { 'harness-sync-lorimer': 2 } }).length === 0)
const twice = { 'harness-sync-lorimer': { last_run: '2026-10-16T22:31:00Z', status: 'blocked', release: 'v2026.10.15.2', reason: 'checkout-untracked', failing_since: '2026-10-16T07:45:36Z', failing_runs: 2 } }
const stuck = blockedClocks(twice, { limits: { 'harness-sync-lorimer': 2 } })
test('two blocked runs in a row are caught with their reason', stuck.length === 1 && stuck[0].since === '2026-10-16' && stuck[0].runs === 2 && stuck[0].reason === 'checkout-untracked')
test('an ok clock is never blocked', blockedClocks({ 'harness-sync-lorimer': { last_run: '2026-10-17T22:31:00Z', status: 'ok', failing_runs: 5 } }, { limits: { 'harness-sync-lorimer': 2 } }).length === 0)
const bb = blockedBlocker(stuck)
test('the blocked-PC blocker says why in plain words, with the release and the one-line fix', bb.title === 'Your PC cannot install the latest release' && bb.detail.includes('files git does not track') && bb.detail.includes('v2026.10.15.2') && bb.detail.includes('2 runs in a row') && bb.detail.includes(PC_REPAIR) && !bb.detail.includes('checkout-untracked') && blockedBlocker([]) === null)
test('a span that changed reason says so instead of telling the latest as the only one', (() => { const s = blockedClocks({ 'harness-sync-lorimer': { status: 'blocked', reason: 'install-failed', failing_runs: 3, failing_since: '2026-10-16T07:45:36Z', reasons: [{ reason: 'checkout-untracked', since: '2026-10-16T07:45:36Z' }, { reason: 'install-failed', since: '2026-10-17T22:31:00Z' }] } }, { limits: { 'harness-sync-lorimer': 2 } }); const d = blockedBlocker(s).detail; return s[0].reason === 'install-failed' && d.includes('its latest run said the installer stopped part way') && d.includes('2 different reasons') })())
test('a latest run with no reason is not given an earlier run\'s word as its own', (() => { const s = blockedClocks({ 'harness-sync-lorimer': { status: 'blocked', failing_runs: 2, failing_since: '2026-10-16T07:45:36Z', reasons: [{ reason: 'checkout-untracked', since: '2026-10-16T07:45:36Z' }] } }, { limits: { 'harness-sync-lorimer': 2 } }); const d = blockedBlocker(s).detail; return s[0].reason === null && s[0].earlier === 'checkout-untracked' && d.includes('its latest run gave no reason; an earlier run in this span said the harness folder') })())
test('a reason nobody worded still reads as a sentence, and a missing run count is not invented', (() => { const d = blockedBlocker([{ clock: 'harness-sync-lorimer', since: '2026-10-16', reason: 'not-a-reason', release: 'unknown' }]).detail; return d.includes('could not name') && !/runs in a row/.test(d) })())
test('a date or run count that is not one never reaches the text', (() => { const d = blockedBlocker([{ clock: 'harness-sync-lorimer', since: '<b>x', runs: '2; rm', reason: 'other', release: 'v2026.10.15.2' }]).detail; return !d.includes('<b>') && !d.includes('2; rm') && d.includes('harness-sync-lorimer has been blocked on v2026.10.15.2') })())
test('a release that is not a release id never reaches the text', !blockedBlocker([{ clock: 'harness-sync-lorimer', since: '2026-10-16', runs: 2, reason: 'other', release: 'C:\\Users\\someone' }]).detail.includes('someone'))
test('the blocked-PC blocker reaches the digest', buildDigest({ blockers: [bb], today: '2026-10-17', policy }).decisions[0].title === 'Your PC cannot install the latest release')
test('the policy watches the PC for both silence and blocking', policy.guardian?.silent_days?.['harness-sync-lorimer'] > 0 && policy.guardian?.blocked_runs?.['harness-sync-lorimer'] >= 2)

console.log(`\n${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
console.log('DIGEST OK')
