#!/usr/bin/env node
/**
 * Sorts the private session archive: which corrections in it does no record hold yet?
 *
 * krishanraja/claude-archive keeps whole Claude Code and Codex transcripts from
 * Krish's computer. The weekly count of unrecorded corrections covers cloud
 * sessions only (docs/harness/session-sample.md, Limits), so nothing looked at
 * these. This reads them on the same terms (contract/closing-the-loops.md,
 * section 3): work sessions only, nothing it cannot place.
 *
 *   node scripts/sort-archive.mjs --archive <claude-archive checkout> --since YYYY-MM-DD --out <file> [--json]
 *
 * It prints counts only. The list goes to --out: each likely correction, redacted
 * and cut short, beside the closest records of the public ledger. A session reads
 * that list, decides which hold a lasting lesson that no record carries, and
 * sends those with record_harness_observation in its own words. The list is
 * private, so --out may not sit inside a repository. This script sends nothing.
 */

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inflateRawSync } from 'node:zlib'
import { parseClaudeCode, parseCodex, scoreTurn } from './mine-sessions.mjs'
import { insideRepository } from './lib/inside-repository.mjs'
import { buildIndex, loadDocuments, search } from './lib/recall.mjs'
import { redact } from './lib/redact.mjs'
import { loadRegistry } from './lib/session-sample.mjs'
import { workTurns } from './lib/session-scope.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const SOURCES = { 'claude-code-transcripts': parseClaudeCode, 'codex-transcripts': parseCodex }
const PIECE = /\.part-(\d+)-of-(\d+)$/
// A longer turn is nearly always a brief or a pasted document, and a correction is short.
const MAX_TURN = 2500

/** Every .jsonl entry of a zip, as [name, () => bytes]. */
export function* entries(zip) {
  const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]))
  if (end < 0) throw new Error('not a zip')
  let at = zip.readUInt32LE(end + 16)
  for (let i = 0; i < zip.readUInt16LE(end + 10); i++) {
    const [method, size, nameLength, extra, comment, start] = [zip.readUInt16LE(at + 10), zip.readUInt32LE(at + 20), zip.readUInt16LE(at + 28), zip.readUInt16LE(at + 30), zip.readUInt16LE(at + 32), zip.readUInt32LE(at + 42)]
    const name = zip.toString('utf8', at + 46, at + 46 + nameLength)
    at += 46 + nameLength + extra + comment
    if (!/\.jsonl(\.part-\d+-of-\d+)?$/.test(name)) continue
    const from = start + 30 + zip.readUInt16LE(start + 26) + zip.readUInt16LE(start + 28)
    yield [name, () => { const raw = zip.subarray(from, from + size); return method ? inflateRawSync(raw) : raw }]
  }
}

// Only the lines that can matter are parsed: transcripts are mostly tool output, which nothing here reads.
const WANTED = ['"user"', '"assistant"', '"session_meta"', '"turn_context"'].map((s) => Buffer.from(s))
function wantedLines(bytes) {
  const out = []
  for (let from = 0; from < bytes.length;) {
    let to = bytes.indexOf(10, from)
    if (to < 0) to = bytes.length
    const line = bytes.subarray(from, to)
    if (line.length < 4e6 && WANTED.some((w) => line.includes(w))) out.push(line.toString('utf8'))
    from = to + 1
  }
  return out
}

/** Likely corrections in the captures filed on or after `since`, from turns sent on or after it. */
export function sortArchive({ archive, since, registry, docs }) {
  const counts = { captures: 0, transcripts: 0, unread: 0, turns: 0, long: 0, other: 0, dropped: {} }
  const found = new Map()
  const pieces = new Map()
  const read = (name, bytes, parse) => {
    counts.transcripts++
    const { turns, dropped } = workTurns(parse(wantedLines(bytes)), registry)
    for (const [why, n] of Object.entries(dropped)) counts.dropped[why] = (counts.dropped[why] || 0) + n
    for (const t of turns) {
      if (t.role !== 'user' || !t.at || t.at.slice(0, 10) < since) continue
      const id = t.source_event_id || `${t.session}|${t.at}`
      if (found.has(id)) continue
      const long = t.text.length > MAX_TURN
      const likely = !long && scoreTurn(t.text).score >= 3
      if (!likely) counts[long ? 'long' : 'other']++
      found.set(id, likely ? t : null)
    }
  }
  for (const [root, parse] of Object.entries(SOURCES)) {
    const base = join(archive, root)
    for (const machine of existsSync(base) ? readdirSync(base) : []) for (const day of readdirSync(join(base, machine)).filter((d) => d >= since)) {
      counts.captures++
      const dir = join(base, machine, day)
      for (const file of readdirSync(dir).filter((f) => f.endsWith('.zip')).sort()) for (const [name, bytes] of entries(readFileSync(join(dir, file)))) {
        const piece = name.match(PIECE)
        if (!piece) { read(name, bytes(), parse); continue }
        const key = `${dir}/${name.replace(PIECE, '')}`
        const held = pieces.get(key) || []
        held[Number(piece[1])] = Buffer.from(bytes())
        pieces.set(key, held)
        if (Object.keys(held).length === Number(piece[2])) { read(key, Buffer.concat(held), parse); pieces.delete(key) }
      }
    }
  }
  counts.unread = pieces.size
  counts.turns = found.size
  const index = buildIndex(docs)
  const list = [...found.values()].filter(Boolean).sort((a, b) => a.at.localeCompare(b.at)).map((t) => {
    const text = redact(t.text).replace(/\s+/g, ' ').slice(0, 500)
    return { at: t.at, repository: t.repository, text, closest: search(index, text, { limit: 3 }).map((r) => ({ id: r.id, dated: r.dated, class: r.class, text: r.text.slice(0, 160) })) }
  })
  return { counts, list }
}

export function render({ counts, list }, since) {
  const dropped = Object.entries(counts.dropped).map(([why, n]) => `${why} ${n}`).join(', ') || 'none'
  if (!counts.transcripts) return `Nothing was measured: the archive holds no capture filed on or after ${since}.`
  return [
    `Captures read: ${counts.captures}, holding ${counts.transcripts} transcripts. Transcripts with a missing piece, not read: ${counts.unread}.`,
    `Turns left out unread: ${dropped}.`,
    `Turns sent in work sessions since ${since}: ${counts.turns}. Likely corrections among them: ${list.length}.`,
    `Not listed: ${counts.other} that do not read like a correction, ${counts.long} longer than ${MAX_TURN} characters.`,
  ].join('\n')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const flag = (f) => { const i = args.indexOf(f); return i < 0 ? null : args[i + 1] }
  const [archive, since, out] = ['--archive', '--since', '--out'].map(flag)
  const stop = (why) => { console.error(`${why} Nothing was read.`); process.exit(2) }
  if (!archive || !out || !/^\d{4}-\d{2}-\d{2}$/.test(since || '')) stop('usage: sort-archive.mjs --archive <dir> --since YYYY-MM-DD --out <file> [--json].')
  if (!existsSync(join(archive, 'CATALOG.jsonl'))) stop('--archive is not a checkout of claude-archive.')
  if (insideRepository(out, HARNESS)) stop('--out is inside a repository, and the list is private.')
  const result = sortArchive({ archive, since, registry: loadRegistry(HARNESS), docs: loadDocuments(HARNESS) })
  writeFileSync(out, args.includes('--json') ? JSON.stringify(result.list, null, 1) : result.list.map((r) => `${r.at.slice(0, 10)} ${r.repository || 'work'}\n  ${r.text}\n${r.closest.map((c) => `    ${c.dated} ${c.class} ${c.id}: ${c.text}`).join('\n')}\n`).join('\n'), { mode: 0o600 })
  console.log(render(result, since))
}
