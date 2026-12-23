/** Synthetic, offline state and receipt tests. No live extractor or dispatch. */
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { toObservation, envelopeSha } from './import-harness-events.mjs'
import { acknowledgePending, finishPending, mine, parseLessons, parseCodex, parseClaudeCode, toEnvelope, verifyReceipts } from './mine-sessions.mjs'
import { sealBatch, validateCursor, validateEvents } from './lib/miner-state.mjs'
import { localProgress, prefixes, legacyGap } from './lib/miner-source.mjs'
import { inspectMiner, inspectionText } from './inspect-miner.mjs'

const root = mkdtempSync(join(tmpdir(), 'miner-recovery-'))
const copy = join(root, 'private copy'), dir = join(root, 'fixture-only')
const paths = { cursorPath: join(copy, 'cursor-codex.json'), pendingPath: join(copy, 'pending-codex.json'), source: 'codex' }
const { cursorPath, pendingPath } = paths
const bytes = (file) => readFileSync(file, 'utf8')
const write = (file, data) => writeFileSync(file, JSON.stringify(data) + '\n')
const receipt = (e) => toObservation({ ...e, payload_sha256: envelopeSha(e) }, '2026-12-21', { requireInbox: false })
const lesson = { kind: 'preference', summary: 'Keep the private fixture detail out of reports.', severity: 'medium', confidence: 'high' }
const make = (index, surface = 'codex') => toEnvelope(lesson, {
  surface, session: surface + 'fixture', index, at: '2026-12-16T00:00:00Z',
})
const a = make(1), b = make(2), c = make(3), other = make(1, 'claude-code')
const different = { ...a, summary: 'Review the alternate interpretation in private.' }
const revision = 'a'.repeat(40)
const month = (rows) => rows.map((r) => typeof r === 'string' ? r : JSON.stringify(r)).join('\n') + '\n'
const storage = [[receipt(a)], []]
let pins = 0
function read(cmd, args) {
  assert.equal(cmd, 'gh')
  assert.equal(args[0], 'api')
  assert.ok(!args.includes('POST'))
  const path = args.at(-1)
  if (path.endsWith('/git/ref/heads/main')) { pins++; return JSON.stringify({ object: { sha: revision } }) }
  assert.ok(path.endsWith('?ref=' + revision))
  const names = ['2026-12.jsonl', '2026-11.jsonl']
  if (path.includes('observations?')) return JSON.stringify(names.map((name) => ({ name, type: 'file' })))
  return month(storage[names.findIndex((name) => path.includes(name))])
}
const cursor = (n) => ({ 'PRIVATE_SENTINEL.jsonl': n })
const batch = (envelopes, start, end) => sealBatch({ envelopes, next_cursor: cursor(end), route: 'dispatch' }, cursor(start))
try {
  mkdirSync(copy)
  mkdirSync(dir)
  assert.equal(verifyReceipts([a, a], { run: read }), true)
  assert.equal(pins, 1)
  assert.equal(verifyReceipts([a, b], { run: read }), false)
  for (const change of [
    { quote: '[codex] A different summary with the original digest.' }, { dated: '2026-12-14' },
    { evidence: receipt(other).evidence }, { episode: { intent: 'Different content' } }, { seen_at: '2999-01-01' },
  ]) {
    storage[0][0] = { ...receipt(a), ...change }
    assert.throws(() => verifyReceipts([a], { run: read }), /receipt/)
    storage[0][0] = receipt(a)
  }
  storage[1].push(receipt(different))
  assert.throws(() => verifyReceipts([a], { run: read }), /payload_conflict/)
  storage[1].pop()
  storage[0].push(receipt(different))
  assert.throws(() => verifyReceipts([a], { run: read }), /payload_conflict/)
  storage[0].pop()
  storage[1].push('{"id":"a","ID":"b"}')
  assert.throws(() => verifyReceipts([a], { run: read }), /invalid_receipt_ledger/)
  storage[1].pop()
  assert.throws(() => verifyReceipts([a, different], { run: read }), /payload_conflict/)
  const extracted = mine([{ role: 'user', text: 'Stop, we must keep the previous order of decisions.', session: 'f', at: a.occurred_at }], {
    surface: 'codex', extract: () => [{ excerpt: 0, ...lesson }, { excerpt: 0, ...lesson, summary: different.summary }],
  })
  assert.equal(extracted.rejected.length, 1)
  assert.equal(extracted.envelopes.length, 0)
  for (const invalid of ['Unable to complete. Example []', '[] and more', '[{"a":1,"a":2}]', 'Here you go:\n[]']) {
    assert.throws(() => parseLessons(invalid), /complete_json_array/)
  }
  for (const bad of ['{}', '{"type":"message","role":"user","role":"assistant","content":"short"}',
    '{"type":"message","role":"user","content":6}', '{"type":"message","role":"user","content":[{"type":"text"}]}']) {
    assert.throws(() => parseCodex([bad], { strict: true }), /invalid_miner_input/)
  }
  assert.throws(() => parseClaudeCode(['{"type":"user","message":{"role":"user","content":null}}'], { strict: true }))
  assert.equal(parseClaudeCode(['{"type":"user","message":{"content":[{"type":"tool_result"}]}}'], { strict: true }).length, 0)
  assert.throws(() => validateEvents([{ ...a, occurred_at: '2999-01-01T00:00:00Z' }], 'codex'), /invalid_miner_envelope/)
  assert.throws(() => validateEvents([a], 'codex', ['private']), /invalid_miner_envelope/)
  const long = [...Array.from({ length: 7 }, () => ({ role: 'user', text: 'weather '.repeat(90), session: 'f' })),
    { role: 'user', text: 'No, always keep the original order of decisions.', session: 'f', at: a.occurred_at }]
  const { excerpts } = mine(long, { surface: 'codex', extract: () => [] })
  assert.ok(excerpts.at(-1).excerpt.length <= 1200 && excerpts.at(-1).excerpt.endsWith(long.at(-1).text))

  write(cursorPath, cursor(1))
  const pending = batch([a, b, a], 1, 3)
  write(pendingPath, pending)
  const original = bytes(pendingPath), start = bytes(cursorPath)
  const sent = []
  const deliver = () => finishPending(paths, { run: read, send: (rows) => {
    sent.push(rows.map((x) => x.event_id))
    return { sent: rows.length, failures: [] }
  } })
  assert.equal(await deliver(), false)
  assert.deepEqual(sent, [[b.event_id]], 'Only the missing event was sent, exactly once')
  assert.equal(bytes(pendingPath), original)
  assert.equal(bytes(cursorPath), start)
  storage[1].push(receipt(b))
  assert.equal(await deliver(), true)
  assert.equal(sent.length, 1, 'Late receipt avoided a second submission')
  assert.deepEqual(JSON.parse(bytes(cursorPath)), cursor(3))
  assert.equal(existsSync(pendingPath), false)
  write(pendingPath, pending)
  assert.equal(await deliver(), true, 'Replay after interruption between the cursor write and removal')
  assert.equal(sent.length, 1)
  const next = batch([c], 3, 4)
  write(pendingPath, next)
  storage[0].push(receipt(c))
  assert.equal(await deliver(), true)
  assert.deepEqual(JSON.parse(bytes(cursorPath)), cursor(4))
  const ack = (value, verify = () => true) => acknowledgePending(value, { ...paths, verify })
  for (const bad of [pending, { ...next, envelopes: [] }, { ...next, route: 'post' }, batch([other], 4, 5),
    batch([a, different], 4, 5), batch([a], 4, -1), batch([a], 4, 3), batch([a], 4, 4.5)]) {
    write(pendingPath, bad)
    assert.throws(() => ack(bad))
    assert.deepEqual(JSON.parse(bytes(cursorPath)), cursor(4))
    assert.ok(existsSync(pendingPath))
  }
  const open = batch([b], 4, 5)
  write(pendingPath, open)
  assert.throws(() => ack(open, () => { write(cursorPath, cursor(7)); return true }), /state_changed/)
  assert.deepEqual(JSON.parse(bytes(cursorPath)), cursor(7))
  write(cursorPath, cursor(4))
  assert.throws(() => ack(open, () => { write(pendingPath, next); return true }), /state_changed/)
  assert.deepEqual(JSON.parse(bytes(pendingPath)), JSON.parse(JSON.stringify(next)))
  write(pendingPath, open)
  write(cursorPath + '.pending', cursor(6))
  assert.throws(() => ack(open), /interrupted/)
  assert.deepEqual(JSON.parse(bytes(cursorPath + '.pending')), cursor(6))
  rmSync(cursorPath + '.pending')

  const cli = (...flags) => spawnSync(process.execPath, [
    join(import.meta.dirname, 'mine-sessions.mjs'), '--source', 'codex', '--state', copy, '--path', dir,
    '--exclude-cwd', root, '--submit', 'dispatch', '--extractor', 'legacy', ...flags,
  ], { cwd: root, encoding: 'utf8', timeout: 10000, env: {
    HOME: root, USERPROFILE: root, PATH: root, SystemRoot: process.env.SystemRoot, HARNESS_CLAUDE_CLI: join(root, 'no-extractor'),
  } })
  const snapshot = bytes(pendingPath)
  assert.equal(cli('--dry-run').status, 0)
  assert.equal(bytes(pendingPath), snapshot)
  assert.deepEqual(JSON.parse(bytes(cursorPath)), cursor(4))
  assert.equal(cli('--dry-rnu').status, 2)
  assert.equal(cli('--from-dry-run').status, 1)
  rmSync(pendingPath)
  const path = join(dir, 'sample.jsonl'), plan = join(copy, 'plan-codex.json')
  writeFileSync(path, '{"type":"message","role":"user","content":"PRIVATE_SENTINEL')
  const truncated = cli('--dry-run')
  assert.equal(truncated.status, 1)
  assert.doesNotMatch(truncated.stderr, /PRIVATE_SENTINEL/)
  assert.equal(existsSync(plan), false)
  write(path, { type: 'message', role: 'user', content: 'Short.' })
  assert.equal(cli('--dry-run').status, 0)
  const reviewed = bytes(plan)
  write(path, { type: 'message', role: 'user', content: 'No, keep the original subject of this story.' })
  assert.equal(cli('--from-dry-run').status, 1, 'Same line count with different input must stop')
  assert.equal(bytes(plan), reviewed)
  assert.deepEqual(JSON.parse(bytes(cursorPath)), cursor(4))
  write(path, { type: 'message', role: 'user', content: 'Short.' })
  assert.equal(cli('--from-dry-run').status, 0)
  assert.equal(JSON.parse(bytes(cursorPath))[path], 1)
  assert.equal(existsSync(plan), false)
  const bound = bytes(cursorPath)
  write(path, { type: 'message', role: 'user', content: 'A different message.' })
  assert.equal(cli('--dry-run').status, 1, 'A consumed line was replaced')
  assert.equal(bytes(cursorPath), bound)
  const records = ['first', 'pending', 'deferred']
  const populate = (lines) => writeFileSync(path, lines.join('\n') + '\n')
  populate(records)
  let current = [path]
  const progress = localProgress(() => current)
  progress.observe(path, records, {})
  const clipped = progress.bind({ [path]: 2 })
  validateCursor(clipped, 'codex')
  assert.equal(progress.check(clipped, {}), true)
  for (const lines of [records.slice(0, 2), ['first', 'pending', 'replaced']]) {
    populate(lines)
    assert.throws(() => progress.check(clipped, {}), /source_changed/)
    assert.throws(() => progress.observe(path, lines, clipped), /source_changed/)
  }
  current = []
  assert.throws(() => progress.requireTails(clipped, current), /source_changed/)
  current = [path]
  const extra = [...records, 'appended']
  populate(extra)
  progress.observe(path, extra, clipped)
  const consumed = progress.bind({ [path]: 4 })
  assert.equal(progress.check(consumed, clipped), false)
  assert.throws(() => validateCursor({ ...consumed, [prefixes]: {} }, 'codex'), /invalid_miner_cursor/)
  const migrated = progress.bind({ [path]: 4 }, '2026-12-16')
  assert.equal(legacyGap(migrated, new Date('2026-12-22T00:00:00Z')), true)
  assert.equal(legacyGap(migrated, new Date('2026-12-28T00:00:00Z')), false)

  // Prove the diagnostic reads Git, ignores working-file drift, makes no
  // private writes and never prints any summary, identifier or location.
  const git = (...args) => execFileSync('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'commit.gpgsign=false',
    '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', ...args], { cwd: root, stdio: 'pipe' })
  const ledger = join(root, 'state/observations/2026-12.jsonl')
  mkdirSync(join(root, 'state/observations'), { recursive: true })
  write(join(root, 'state/heartbeats.json'), { 'session-miner-lorimer': { last_run: '2026-12-21T01:00:00Z', status: 'ok' } })
  const marker = receipt({ ...lesson, event_id: 'taste-ledger:2026-12-14:reading', surface: 'github-actions',
    occurred_at: '2026-12-14T00:00:00Z', kind: 'successful_pattern', outcome: 'succeeded',
    evidence_ref: 'inspirationhouse:taste_signals:2026-12-14:reading:0' })
  writeFileSync(ledger, month([receipt(a), receipt(other), marker]))
  git('init', '--quiet', '--template=')
  git('add', 'state')
  git('commit', '-qm', 'Synthetic ledger')
  writeFileSync(ledger, 'uncommitted + malformed\n')
  const inspect = () => inspectMiner({ root, state: copy, now: new Date('2026-12-21T08:00:00Z') })
  write(cursorPath, cursor(1))
  write(pendingPath, pending)
  write(join(copy, 'cursor-claude-code.json'), cursor(0))
  write(join(copy, 'pending-claude-code.json'), batch([other], 0, 1))
  const partial = inspect()
  assert.equal(partial.status, 'blocked')
  assert.equal(partial.current, null)
  assert.match(partial.reason, /awaiting its receipt/)
  assert.equal(partial.copies[0].status, 'partial')
  assert.equal(partial.copies[0].matched, 1)
  const blockedText = inspectionText({ ...partial, job: { status: 'blocked', reason: 'miner-receipts' },
    reason: 'AI-conversation corrections unread: the session miner last processed 2026-10-23; local session miner did not confirm both sources' })
  assert.match(blockedText, /Reason\s+miner-receipts\nThe miner could not/)
  assert.match(blockedText, /Last conversation processed on 2026-10-23\. The local miner could not confirm\s+both sources\./)
  assert.equal(bytes(pendingPath), original)
  write(pendingPath, batch([different], 1, 2))
  assert.equal(inspect().copies[0].reason, 'ledger-conflict')
  write(pendingPath, batch([different, a], 1, 2))
  assert.equal(inspect().copies[0].reason, 'batch-conflict')
  const mixed = inspectionText(inspect(), 38).split('NEXT CHECK')[1].replace(/\s+/g, ' ')
  assert.match(mixed, /Codex Two saved interpretations/)
  assert.match(mixed, /Claude Code Recheck against current main/)
  write(pendingPath, batch([a], 1, 2))
  assert.equal(inspect().status, 'matched')
  assert.equal(inspect().current, 0)
  write(pendingPath, { route: 'dispatch', next_cursor: cursor(2), envelopes: [a] })
  const oldBatch = bytes(pendingPath)
  assert.equal(inspect().copies[0].status, 'legacy')
  assert.equal(inspect().current, null)
  await assert.rejects(finishPending({ ...paths, checkSource: () => assert.fail('No legacy source reads') },
    { run: read, send: () => assert.fail('No unreviewed legacy sends') }), /legacy_miner_batch/)
  assert.equal(bytes(pendingPath), oldBatch)
  assert.deepEqual(JSON.parse(bytes(cursorPath)), cursor(1))
  write(pendingPath, batch([a, { ...b, occurred_at: '2026-12-21T01:00:00Z' }], 1, 3))
  assert.equal(inspect().current, 0, 'A later pending event cannot invalidate the previous week')
  for (const width of [20, 32, 40, 65, 80, 132]) {
    const ui = inspectionText(partial, width)
    assert.ok(ui.split('\n').every((line) => line.length <= width))
    for (const token of [a.summary, a.event_id, a.episode_id, 'PRIVATE_SENTINEL', root]) {
      assert.ok(!ui.includes(token) && !JSON.stringify(partial).includes(token))
    }
  }
  console.log('MINER RECOVERY OK. Pinned ledger, delayed receipt, interruption, replay, second cycle, source and privacy controls.')
} finally {
  rmSync(root, { recursive: true, force: true })
}
