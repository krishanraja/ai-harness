#!/usr/bin/env node
/**
 * Checks the chain shapes in tool-router's references/compositions.md against state/tool-operations.json.
 *
 * The reference names real operations of connected tools, and those change without telling anyone. The state file holds
 * each one it names: the tool it belongs to, whether using it can cost money or reach somebody, and the day a session
 * last saw it in the live list. This script needs no network. It fails when the reference names an operation the file
 * does not know, when the file keeps one the reference dropped, when a paragraph or list item names an operation that
 * can cost money or reach somebody without saying, there, that it waits for a yes, or when the reference's own re-check
 * date is more than 31 days after the oldest look.
 *
 *   node scripts/check-compositions.mjs                      check, the default
 *   node scripts/check-compositions.mjs --age                also fail once the reference's own re-check date has passed
 *   node scripts/check-compositions.mjs --seen names.txt --on YYYY-MM-DD
 *       a session writes the names of the tools it can really see, one a line and whole (mcp__Buffer__create_post; an
 *       operation of Control Center's gateway as gateway__elevenlabs.allowance), and this records what is there and names
 *       what is missing. Remove or replace a missing operation in the reference before moving its re-check date.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
export const REFERENCE = 'skills/tool-router/references/compositions.md'
export const STATE = 'state/tool-operations.json'
const KINDS = ['read', 'make', 'paid', 'outward']
/** The only words that count as saying an operation waits. Each says it outright; "no approval needed" matches none. */
const WAITS = /(?<!\b(?:not|never|no longer) )\b(?:waits? for (?:his|its own) (?:yes|approval|pick)|needs? (?:his|its own) (?:yes|approval)|(?:is|are) outside his rules)\b/i
/** What a shape says it learned from a run is a record of that run, not a step to take. */
const RECORD = /^\*\*Run on /
const LOOK_LASTS = 31
const day = /^\d{4}-\d{2}-\d{2}$/
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** Every backticked name, less the words the state file lists as not being an operation. */
export function namesIn(text, notOperations = []) {
  const skip = new Set(notOperations)
  return new Set([...text.matchAll(/`([A-Za-z][A-Za-z0-9_.-]*[A-Za-z0-9_-])`/g)].map((m) => m[1]).filter((n) => !skip.has(n) && !n.endsWith('_')))
}

/** The day after which the reference says its own shapes are unverified. */
export function recheckBy(text) {
  const m = /Re-check by (\d{1,2}) ([A-Z][a-z]+) (\d{4})/.exec(text)
  const month = m ? MONTHS.indexOf(m[2]) + 1 : 0
  return month ? `${m[3]}-${String(month).padStart(2, '0')}-${m[1].padStart(2, '0')}` : null
}

/** A shape's paragraphs and list items. An item inside another stands on its own, and a run's record takes its own items along. */
function parts(shape) {
  const out = []
  let record = false
  for (const line of shape.split('\n')) {
    const item = /^(\s*)(?:[-*]|\d+\.) (.*)$/.exec(line)
    if (item) {
      if (!item[1]) record = RECORD.test(item[2])
      out.push({ text: item[2], record })
    } else if (!line.trim()) out.push({ text: '', record: false })
    else if (out.length) out[out.length - 1].text += ` ${line.trim()}`
  }
  return out.filter((p) => p.text)
}

const daysAfter = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)

/** What is wrong, in plain sentences. Empty means sound. Pure. */
export function compositionProblems(text, state, { today = null } = {}) {
  const out = []
  const ops = state.operations ?? {}
  const named = namesIn(text, state.not_operations)
  for (const n of named) if (!Object.hasOwn(ops, n)) out.push(`${n} is named in ${REFERENCE} and not in ${STATE}: confirm it in the live schema, then add it`)
  for (const [n, op] of Object.entries(ops)) {
    if (!named.has(n)) out.push(`${n} is in ${STATE} and no longer named in ${REFERENCE}`)
    if (typeof op.tool !== 'string' || !op.tool) out.push(`${n} does not say which tool it belongs to`)
    if (!KINDS.includes(op.kind)) out.push(`${n}: kind is one of ${KINDS.join(', ')}`)
    if (!day.test(op.seen ?? '')) out.push(`${n}: seen is the day it was last read in a live list`)
  }
  const beside = state.free_reads ?? {}
  if (!day.test(beside.seen ?? '')) out.push('free_reads: seen is the day they were last read in a live list')
  for (const [tool, names] of Object.entries(beside.tools ?? {})) for (const n of names) {
    if (Object.values(ops).some((op) => op.tool === tool && op === ops[n])) out.push(`${n} is both an operation a chain shape names and a free read: keep it once`)
  }
  for (const [n, op] of Object.entries(ops)) if (op.free_with && op.kind !== 'paid') out.push(`${n}: free_with is for an operation that is otherwise paid`)
  for (const n of state.not_operations ?? []) if (!text.includes(`\`${n}\``)) out.push(`${n} is listed as not an operation and is no longer in ${REFERENCE}`)
  for (const shape of text.split(/^(?=###? )/m)) {
    const title = shape.split('\n', 1)[0].replace(/^#+ /, '')
    const walled = (t) => [...namesIn(t)].filter((n) => ['paid', 'outward'].includes(ops[n]?.kind))
    const all = parts(shape), said = new Set(all.filter((p) => !p.record && WAITS.test(p.text)).flatMap((p) => walled(p.text)))
    const silent = new Set([...all.filter((p) => !p.record && !WAITS.test(p.text)).flatMap((p) => walled(p.text)), ...walled(shape).filter((n) => !said.has(n))])
    if (silent.size) out.push(`"${title}" names ${[...silent].join(', ')}, which can cost money or reach somebody, and the same paragraph or list item never says that it waits for his yes`)
  }
  const by = recheckBy(text)
  if (!by) out.push(`${REFERENCE} no longer says "Re-check by <day> <month> <year>"`)
  else {
    const oldest = [...Object.values(ops).map((op) => op.seen), beside.seen].filter((d) => day.test(d ?? '')).sort()[0]
    if (oldest && by > daysAfter(oldest, LOOK_LASTS)) out.push(`${REFERENCE} says "Re-check by" ${by}, more than ${LOOK_LASTS} days after ${oldest}, the oldest day an operation in ${STATE} was seen: look again before moving that date`)
  }
  if (by && today && today > by) out.push(`${REFERENCE} was to be checked again by ${by}: read each operation in the live schemas, then run this with --seen`)
  return out
}

/** "21st Dev" and "21st_Dev" are one server. */
const server = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '')

/** The state after a session has looked, and what it could not find. An operation counts only on its own tool's server:
 *  two tools can use one name. Pure. */
export function recordSeen(state, live, on) {
  const have = new Set(live.flatMap((l) => {
    const m = /^(?:mcp__(.+?)|(gateway))__(\S+)$/.exec(l.trim())
    return m ? [`${server(m[1] ?? 'Control Center gateway')} ${m[3]}`] : []
  }))
  const missing = []
  const operations = Object.fromEntries(Object.entries(state.operations).map(([n, op]) => {
    if (have.has(`${server(op.tool)} ${n}`)) return [n, { ...op, seen: on }]
    missing.push(n)
    return [n, op]
  }))
  const beside = state.free_reads
  const gone = Object.entries(beside?.tools ?? {}).flatMap(([tool, names]) => names.filter((n) => !have.has(`${server(tool)} ${n}`)))
  return { state: { ...state, operations, ...(beside ? { free_reads: gone.length ? beside : { ...beside, seen: on } } : {}) }, missing: [...missing, ...gone] }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1] ?? null }
  const text = readFileSync(join(HARNESS, REFERENCE), 'utf8').replace(/\r\n/g, '\n')
  const state = JSON.parse(readFileSync(join(HARNESS, STATE), 'utf8'))
  if (process.argv.includes('--seen')) {
    const file = arg('--seen'), on = arg('--on')
    if (!file || !day.test(on ?? '')) { console.error('give --seen <file of tool names> --on YYYY-MM-DD'); process.exit(2) }
    const { state: next, missing } = recordSeen(state, readFileSync(file, 'utf8').split('\n'), on)
    writeFileSync(join(HARNESS, STATE), `${JSON.stringify(next, null, 2)}\n`)
    console.log(`recorded ${Object.keys(next.operations).length - missing.length} operations as seen on ${on}`)
    if (missing.length) console.log(`not in the live list: ${missing.join(', ')}`)
    process.exit(missing.length ? 1 : 0)
  }
  const problems = compositionProblems(text, state, { today: process.argv.includes('--age') ? new Date().toISOString().slice(0, 10) : null })
  if (problems.length) { console.error(problems.map((p) => `- ${p}`).join('\n')); process.exit(1) }
  console.log(`compositions: ${Object.keys(state.operations).length} operations known, to be checked again by ${recheckBy(text)}`)
}
