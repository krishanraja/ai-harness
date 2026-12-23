/** Private, append-only input check. Never open a path named by a saved
 * cursor. Only the current discovery pass supplies paths to read. */
import { createHash } from 'node:crypto'
import { readEvidenceFile } from './evidence-file.mjs'
import { validUtcTime } from './heartbeat-evidence.mjs'

export const prefixes = '__miner_prefixes_v1'
const deferred = '__miner_deferred_v1'
const integrity = '__miner_cursor_sha256'
const legacyDay = '__miner_legacy_through'
const reserved = new Set([prefixes, deferred, integrity, legacyDay])
export const positions = (cursor) => Object.keys(cursor).filter((key) => !reserved.has(key))
export const unbound = (cursor) => !Object.hasOwn(cursor, prefixes)
export const deferredCount = (cursor) => Object.keys(cursor[deferred] || {}).length
export const legacyThrough = (cursor) => cursor[legacyDay] ?? null
export function legacyGap(cursor, now = new Date()) {
  const monday = new Date(now)
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7 - 7)
  return !!cursor[legacyDay] && cursor[legacyDay] >= monday.toISOString().slice(0, 10)
}
const seal = ({ [integrity]: _, ...body }) => createHash('sha256').update(JSON.stringify(body)).digest('hex')
const digest = (lines, n) => createHash('sha256').update(lines.slice(0, n).join('\n')).digest('hex')
const fail = () => { throw new Error('miner_source_changed') }
const map = (v) => v && typeof v === 'object' && !Array.isArray(v)
const valid = (s) => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s)

// Legacy files have integer positions only. A partially edited modern file
// must never become a new baseline, even when its positions look plausible.
export function validProgress(cursor) {
  if (![...reserved].some((k) => Object.hasOwn(cursor, k))) return true
  if (!map(cursor[prefixes]) || !map(cursor[deferred]) || cursor[integrity] !== seal(cursor)) return false
  if (Object.hasOwn(cursor, legacyDay) && !validUtcTime(cursor[legacyDay] + 'T00:00:00Z')) return false
  const paths = positions(cursor)
  if (Object.keys(cursor[prefixes]).length !== paths.length ||
      paths.some((path) => cursor[prefixes][path] !== null && !valid(cursor[prefixes][path]))) return false
  return Object.entries(cursor[deferred]).every(([file, tail]) =>
    map(tail) && Object.hasOwn(cursor[prefixes], file) && Number.isSafeInteger(tail.count) &&
    tail.count > cursor[file] && valid(tail.hash))
}

function checkTail(cursor, file, lines) {
  const tail = cursor[deferred]?.[file]
  if (tail && (lines.length < tail.count || digest(lines, tail.count) !== tail.hash)) fail()
}
const read = (file) => {
  const bytes = readEvidenceFile(file)
  if (!bytes) fail()
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes).split('\n').filter(Boolean)
}

// Counts refer to nonempty JSONL records. Adding a trailing newline does
// not change a record. Legacy integer cursors gain a baseline on first read.
export function localProgress(discover) {
  const scanned = new Map()
  return {
    requireTails(cursor, files) {
      const found = new Set(files)
      if (Object.keys(cursor[deferred] || {}).some((f) => !found.has(f))) fail()
    },
    observe(file, lines, prior) {
      const n = prior[file] ?? 0
      const expected = prior[prefixes]?.[file]
      if (n > lines.length || (expected && digest(lines, n) !== expected)) fail()
      checkTail(prior, file, lines)
      scanned.set(file, { count: lines.length, hash: digest(lines, lines.length) })
    },
    bind(cursor, legacy) {
      // null means an absent, previously retired legacy file. If it
      // reappears, its lines require the same review as an old cursor.
      const hashes = Object.fromEntries(positions(cursor).map((f) => [f, cursor[prefixes]?.[f] ?? null]))
      const tails = {}
      for (const [file, { count, hash }] of scanned) {
        if (!Object.hasOwn(cursor, file)) continue
        const n = cursor[file]
        if (n > count) fail()
        if (n === count) hashes[file] = hash
        else {
          // The cap can split a file. Bind only the prefix actually read.
          const lines = read(file)
          if (lines.length < count || digest(lines, count) !== hash) fail()
          hashes[file] = digest(lines, n)
          tails[file] = { count, hash }
        }
      }
      const out = { ...cursor, [prefixes]: hashes, [deferred]: tails }
      if (legacy && (!out[legacyDay] || legacy > out[legacyDay])) out[legacyDay] = legacy
      return { ...out, [integrity]: seal(out) }
    },
    check(cursor, previous) {
      const files = new Set(discover())
      if (!files.size) fail()
      this.requireTails(cursor, files)
      // A retired file with an unchanged old position need not still exist.
      // A batch cannot advance a missing file or an unbound legacy position.
      for (const file of positions(cursor)) {
        if (cursor[file] !== previous[file] && (!files.has(file) || !cursor[prefixes]?.[file])) fail()
      }
      let more = false
      for (const file of files) {
        const n = cursor[file] ?? 0
        const lines = read(file)
        if (lines.length < n || (n && digest(lines, n) !== cursor[prefixes]?.[file])) fail()
        checkTail(cursor, file, lines)
        if (lines.length > n) more = true
      }
      return more
    },
  }
}
