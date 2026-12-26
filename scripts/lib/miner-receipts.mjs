/** Resolve a miner delivery by its durable id and payload, across the full
 * ledger. Keep private event text, local paths and provider keys out of errors. */
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { observationId, envelopeSha, toObservation } from '../import-harness-events.mjs'
import { validateEpisode } from './learning-episode.mjs'
import { evidenceJson } from './evidence-json.mjs'
import { validUtcTime } from './heartbeat-evidence.mjs'

const hex = (s, n) => typeof s === 'string' && s.length === n && /^[0-9a-f]+$/.test(s)
const date = (day) => typeof day === 'string' && validUtcTime(day + 'T00:00:00Z')
const kinds = new Set(['explicit_correction', 'failure', 'missed_trigger', 'false_trigger', 'repeated_manual_step',
  'successful_pattern', 'contradiction', 'preference', 'friction'])
const suffix = (...parts) => createHash('sha256').update(parts.join('\0')).digest('hex').slice(0, 24)
export const monthFile = (file) => typeof file === 'string' && /^\d{4}-(?:0[1-9]|1[012])\.jsonl$/.test(file)

// Receipt metadata can be added by another intake, or the same event can
// arrive on a later day. Neither changes what happened in the session.
const fields = ['id', 'payload_sha256', 'source', 'producer', 'evidence', 'evidence_ref', 'dated', 'quote', 'class',
  'repo', 'outcome', 'severity', 'confidence', 'episode_id', 'episode', 'source_revision', 'knowledge_type']
export const sameObservation = (a, b) => (a.schema_version ?? 1) === (b.schema_version ?? 1) &&
  fields.every((key) => isDeepStrictEqual(a[key], b[key]))

export function minerSource(row) {
  const source = typeof row?.evidence === 'string' &&
    /^inbox:session-miner:(claude-code|codex|claude-code-web):[a-f0-9]{24}$/.exec(row.evidence)?.[1]
  if (!source || row.source !== 'harness-inbox' || row.producer !== 'session-miner' ||
      ![undefined, 1, 2].includes(row.schema_version) || !hex(row.id, 16) || !hex(row.payload_sha256, 64) ||
      !date(row.dated) || !date(row.seen_at) || row.seen_at < row.dated ||
      typeof row.quote !== 'string' || !row.quote.startsWith('[' + source + '] ') ||
      !row.quote.slice(source.length + 3).trim() ||
      typeof row.evidence_ref !== 'string' || !/^session:[a-f0-9]{16}$/.test(row.evidence_ref) ||
      (row.schema_version === 2 && row.episode_id !== 'episode:' + row.evidence_ref.slice(8))) return null
  const kind = row.class === 'correction' ? 'explicit_correction' : row.class
  if (!kinds.has(kind) || row.class === 'explicit_correction') return null
  const locator = row.evidence_ref.slice(8)
  const code = row.evidence.slice(-24)
  // Older miners included the summary. The v2 identity intentionally
  // excludes surface, so verify its event code and label independently.
  if (code !== suffix(locator, kind) && (row.schema_version === 2 ||
      code !== suffix(locator, kind, row.quote.slice(source.length + 3).replace(/ Related: \S+\.$/, '')))) return null
  if (row.schema_version === 2) {
    try {
      validateEpisode({ schema_version: 2, repository: row.repo, episode_id: row.episode_id,
        knowledge_type: row.knowledge_type, episode: row.episode, source_revision: row.source_revision })
    } catch { return null }
  }
  return observationId({ event_id: row.evidence.slice(6), schema_version: row.schema_version,
    episode_id: row.episode_id, kind }) === row.id ? source : null
}

export function eventReceipt(event) {
  return { id: observationId(event), payload_sha256: envelopeSha(event), event }
}

// A repeated identical envelope is a replay. Divergent interpretations of one
// episode and kind cannot both be durably acknowledged. Never pick a winner.
export function receiptMap(receipts) {
  const wanted = new Map()
  for (const r of receipts) {
    if (!hex(r?.id, 16) || !hex(r.payload_sha256, 64)) throw new Error('invalid_miner_receipt')
    if (wanted.has(r.id) && wanted.get(r.id).payload_sha256 !== r.payload_sha256) throw new Error('durable_receipt_payload_conflict')
    if (r.event || !wanted.has(r.id)) wanted.set(r.id, r)
  }
  return wanted
}

export function uniqueEvents(events) {
  const distinct = new Map()
  receiptMap(events.map(eventReceipt))
  for (const event of events) distinct.set(observationId(event), event)
  return [...distinct.values()]
}

export function* ledgerRows(months) {
  try {
    for (const bytes of months) {
      const text = typeof bytes === 'string' ? bytes : new TextDecoder('utf-8', { fatal: true }).decode(bytes)
      for (const line of text.split('\n')) {
        if (!line.trim()) continue
        const row = evidenceJson(line)
        if (typeof row?.id !== 'string' || !row.id) throw new Error()
        yield row
      }
    }
  } catch (e) {
    if (e.message === 'receipt_source_unavailable') throw e
    throw new Error('invalid_receipt_ledger')
  }
}

export function missingReceipts(wanted, rows, today = new Date().toISOString().slice(0, 10)) {
  const missing = new Set(wanted.keys())
  const seen = new Map()
  for (const row of rows) {
    if (!wanted.has(row.id)) continue
    const { event, payload_sha256 } = wanted.get(row.id)
    if (payload_sha256 !== row.payload_sha256) throw new Error('durable_receipt_payload_conflict')
    if (!minerSource(row) || row.seen_at > today) throw new Error('invalid_miner_receipt')
    if (event && !sameObservation(row, toObservation({ ...event, payload_sha256 }, row.seen_at, { requireInbox: false }))) {
      throw new Error('durable_receipt_payload_conflict')
    }
    if (seen.has(row.id) && !sameObservation(row, seen.get(row.id))) throw new Error('durable_receipt_payload_conflict')
    seen.set(row.id, row)
    // Keep the original expectation. A later duplicate may contradict it.
    missing.delete(row.id)
  }
  return missing
}
