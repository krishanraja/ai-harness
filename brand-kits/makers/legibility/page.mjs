// Legibility's boxes, what has to be true of them, and the three pictures. A person copies what the check answered. The verdict and the headline are
// worked out from the evidence by the check's own rule, so a card can never say more than the check did.
import data from './data.json'
import { createElement as h, esc, raw } from '../shell/jsx'
import { lines, misfits } from '../shell/frame'
import { consistentCheck } from 'site/src/lib/api/check-result'
import { verdictHeadline, verdictLabel } from 'site/src/lib/api/cohort'
import { JSON_ISSUES, PRODUCT_COPY, PRODUCT_FIX, PRODUCT_ISSUES } from 'site/src/lib/api/markup-evidence'
import { CHECK_DEPTH_LIMIT, HOMEPAGE_REASONS, normaliseDomainInput, REASON_COPY, REASON_FIX } from 'site/src/lib/api/readability'
import { REASON_PAGES } from 'site/src/content/reasons'
import { Barcode, QUIET } from 'site/src/components/site/Barcode'
import { PATTERNS, START_B, STOP } from 'site/src/lib/code128'

const now = () => new Date(globalThis.makerNow ?? Date.now()), JSON_LINES = Object.values(JSON_ISSUES), answers = Object.fromEntries(data.answers)
/** A bar narrower than two pixels is lost when a post is made smaller. */
const LONGEST = 44
const straight = (t) => String(t ?? '').trim().replace(/\s+/g, ' ')
/** What the check found, from the line it wrote. Null for a line it cannot write. */
export function finding(host, typed) {
  const line = straight(typed).replace(/'/g, '’'), all = line.replace(/ \(redirected to [a-z0-9.-]+\)$/, '')
  const as = (readable, reason, method, http_status) => ({ host, readable, reason, method, http_status, detail: line })
  const many = /^None of the (\d+) JSON-LD blocks passed\. (.+)$/.exec(all), few = /^(\d+) characters of text before scripts run \(fewer than 500\)$/.exec(all), http = /^HTTP ([2-5]\d\d)( on one request\. Inconclusive\. We could not confirm a block\.)?$/.exec(all), refused = http && ['401', '403', '429'].includes(http[1])
  const it = /^\d+ JSON-LD blocks?( |$)/.test(all) ? as(true, null, 'jsonld', 200) : /^\d+ og: tags( |$)/.test(all) ? as(true, null, 'opengraph', 200)
    : Object.values(PRODUCT_ISSUES).includes(all) || JSON_LINES.includes(all) || (many && Number(many[1]) > 1 && JSON_LINES.includes(many[2])) || /^No JSON-LD, (0 og: tags|1 og: tag)$/.test(all) ? as(false, 'no_structured_data', 'none', 200)
      : few && Number(few[1]) < 500 ? as(false, 'js_shell', 'none', 200) : all === '200 with a challenge interstitial' ? as(false, 'blocked', 'none', 200) : all === CHECK_DEPTH_LIMIT ? as(false, 'error', 'none', 200)
        : http && refused === !!http[2] ? as(false, 'error', 'none', Number(http[1])) : answers[line] ? as(false, answers[line], 'none', undefined) : null
  return it && consistentCheck(it) ? it : null
}
const hostOf = (v) => normaliseDomainInput(String(v.host ?? '')).host, foundOf = (v) => finding(hostOf(v), v.evidence)
const labelOf = (f) => verdictLabel(f.readable, f.reason, f.detail), LABELS = ['Markup found', 'Markup found. Check the JSON-LD.', 'No usable markup', 'Product data needs a correction', 'Access restricted', 'Inconclusive']
/** The time as it is written in a day of 24 hours, from 20:57, 9:05 or 20:57 UTC. The site writes the day and the time as one line, and `heard` parts them. */
const clock = (t) => { const m = /^(\d{1,2}):(\d{2})(?::\d{2})?(?: ?UTC)?$/i.exec(straight(t)); return m && Number(m[1]) < 24 && Number(m[2]) < 60 ? `${m[1].padStart(2, '0')}:${m[2]}` : null }
/** An address with accents has a coded form, which is what a barcode can hold and nobody knows by sight. The words take the letters somebody typed. */
const nameOf = (v) => { const host = hostOf(v), own = straight(v.host).toLowerCase().normalize('NFC').replace(/^https?:\/\//, '').replace(/[/?#:].*$/, '').replace(/\.$/, ''); if (!host || own === host || !/^[a-z0-9.\-\u00df-\u017f]+$/.test(own)) return host; try { return new URL(`http://${own}`).hostname === host ? own : host } catch { return host } }
const moment = (v) => `${v.date}T${clock(v.time)}:00Z`, day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const RESULT = [
  { id: 'host', label: 'Address', hint: 'The one that was checked, without https://.' },
  { id: 'date', kind: 'date', label: 'Day of the check', half: true }, { id: 'time', label: 'Time, in UTC', half: true, hint: 'Paste the site’s own line, such as 2026-12-27 20:57 UTC, and it fills in the day too.' },
  { id: 'evidence', kind: 'lines', rows: 3, label: 'Evidence', hint: 'Copy the line under “Evidence”, the whole of it and nothing else.' },
  { id: 'verdict', kind: 'choice', label: 'Verdict', hint: 'As the check gave it. The page compares it with the evidence.', options: LABELS.map((l) => ({ id: l, label: l })) },
]
const KINDS = [...HOMEPAGE_REASONS.map((id) => ({ id, label: REASON_PAGES[id].title })), { id: 'product', label: 'The product data needs a correction' }]
const FINDING = [{ id: 'kind', kind: 'choice', label: 'Which finding?', hint: 'The words come from the site, so the card and the site say the same thing.', options: KINDS }]
const pieces = [
  { id: 'result', title: 'A result', width: 1080, height: 1080, edge: 55, says: 'A square post that shows what the check answered for one homepage.', fields: RESULT },
  { id: 'result-wide', title: 'A result, wide', width: 1600, height: 900, edge: 80, says: 'The same, for a slide or a wide post.', fields: RESULT },
  { id: 'finding', title: 'A finding', width: 1080, height: 1350, edge: 55, says: 'A tall post that explains one thing the check can find. It names no site.', fields: FINDING },
]
function check(v, p) {
  const bad = [], no = (field, say, missing = false) => bad.push({ field, say, missing })
  if (p.id === 'finding') { if (!KINDS.some((k) => k.id === v.kind)) no('kind', 'The finding.', true); return bad }
  const to = normaliseDomainInput(String(v.host ?? ''))
  if (!straight(v.host)) no('host', 'The address.', true); else if (to.error) no('host', to.error)
  if (!v.date) no('date', 'The day of the check.', true)
  if (!straight(v.time)) no('time', 'The time of the check.', true); else if (!clock(v.time)) no('time', 'Write the time as the site does, such as 20:57 or 09:05.')
  else if (v.date && moment(v) > now().toISOString()) no('date', 'This moment has not come yet.')
  if (!straight(v.evidence)) no('evidence', 'The evidence.', true)
  if (!v.verdict) no('verdict', 'The verdict.', true)
  if (!straight(v.evidence) || !to.host) return bad
  const f = foundOf(v)
  if (!f) no('evidence', 'This is not a line the check writes. Copy the whole line under “Evidence” from the result, and change nothing in it.')
  else if (v.verdict && v.verdict !== labelOf(f)) no('verdict', `With this evidence the check says “${labelOf(f)}”.`)
  return bad
}

const foot = (says) => h('div', { className: 'lm-foot' }, h('img', { src: data.mark.gold, alt: '' }), h('b', null, 'legibility.io'), h('span', null, says))
const result = (v, p, [head, text]) => { const host = hostOf(v), f = foundOf(v), coded = host.length <= LONGEST
  return h('div', { className: `lm${p.id === 'result-wide' ? ' lm-wide' : ''}${coded ? '' : ' no-code'}`, style: { '--h': `${head}px`, '--t': `${text}px` } }, coded ? h(Barcode, { text: host, className: 'lm-code' }) : null,
    h('div', { className: 'lm-who' }, h('b', { 'data-field': 'host' }, nameOf(v)), h('span', null, `${day(v.date)}, ${clock(v.time)} UTC`)),
    h('div', { className: 'lm-body' }, h('h1', null, verdictHeadline(f.readable, f.reason, 'this homepage', f.detail)),
      h('dl', null, ...[['Evidence', raw(`<span data-field="evidence">${esc(f.detail).replace(/(\d+ (?:JSON-LD|og:)|robots\.txt)/g, '<span style="white-space:nowrap">$1</span>')}</span>`)], ['Verdict', labelOf(f)], ['What it covers', 'One homepage, before scripts run']].map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b))))), foot('Check yours, free')) }
const about = (v, [head, text]) => { const product = v.kind === 'product', title = product ? 'The product data needs a correction' : REASON_PAGES[v.kind].title
  return h('div', { className: 'lm lm-finding', style: { '--h': `${head}px`, '--t': `${text}px` } }, h('header', null, h('h1', null, `${title}.`)), h('div', { className: 'lm-body' }, ...[['What the check saw', product ? PRODUCT_COPY : REASON_COPY[v.kind]], ['What to do next', product ? PRODUCT_FIX : REASON_FIX[v.kind]]].map(([a, b]) => h('section', null, h('h2', null, a), h('p', null, b)))), foot('Read the findings guide')) }
/** The largest type at which everything stands above the foot. */
const SIZES = { result: [[90, 32], [80, 32], [72, 32], [66, 30], [60, 28]], 'result-wide': [[88, 32], [76, 32], [66, 30], [58, 28]], finding: [[112, 42], [112, 39], [112, 36], [100, 36], [88, 34]] }
const draw = (v, p) => { let html
  for (const s of SIZES[p.id]) { html = String(p.id === 'finding' ? about(v, s) : result(v, p, s)); const t = document.createElement('div'); t.style.cssText = `position:absolute;left:0;top:0;width:${p.width}px;height:${p.height}px`; t.innerHTML = html; document.body.append(t)
    const body = t.querySelector('.lm-body'), end = Math.max(...lines(body).map((l) => l.bottom)), head = t.querySelector('header'), room = body.getBoundingClientRect().bottom - end >= (p.id === 'finding' ? 30 : 24) && (!head || Math.max(...lines(head).map((l) => l.bottom)) <= head.getBoundingClientRect().bottom - 40); t.remove(); if (room) return html }
  throw new Error('there is too much text for the picture') }

/** Reads the barcode back from the finished pixels, as a scanner does: from the widths of the bars alone. */
function read(pen, width, y) {
  const row = pen.getImageData(0, y, width, 1).data, runs = []; let was = null
  for (let x = 0; x < width; x++) { const dark = row[x * 4] < 128; if (dark === was) runs[runs.length - 1]++; else { runs.push(1); was = dark } }
  if (row[0] < 128) return null
  runs.shift(); runs.pop()
  if ((runs.length - 7) % 6) return null
  const at = (from, n, modules) => { const part = runs.slice(from, from + n), all = part.reduce((a, b) => a + b, 0); return part.map((w) => Math.round((w * modules) / all)).join('') }, values = []
  for (let i = 0; i < runs.length - 7; i += 6) values.push(PATTERNS.indexOf(at(i, 6, 11)))
  if (values[0] !== START_B || values.includes(-1) || at(runs.length - 7, 7, 13) !== STOP) return null
  const sum = values.pop(), text = values.slice(1); if (text.reduce((s, n, i) => s + n * (i + 1), START_B) % 103 !== sum) return null
  return text.map((n) => String.fromCharCode(n + 32)).join('')
}
const slug = (s) => s.replace(/[^a-z0-9]+/g, '-')
export default {
  root: '', pieces, fields: (v, p) => p.fields, check, misfits, draw,
  proof: (pen, v, p) => { const host = p.id !== 'finding' && hostOf(v); if (!host || host.length > LONGEST) return []; const wrong = [40, 75, 110].filter((y) => read(pen, p.width, y) !== host); return wrong.length ? [{ field: 'host', say: 'The barcode did not read back as this address, so nothing was saved.' }] : [] },
  heard: (v, id) => { const m = id === 'time' && /^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}:\d{2}(?::\d{2})?(?: ?UTC|Z)?)$/.exec(straight(v.time)); if (m) Object.assign(v, { date: m[1], time: clock(m[2].replace('Z', '')) ?? v.time }) },
  example: (id) => (id === 'finding' ? { kind: 'js_shell' } : { host: 'legibility.io', date: '2026-12-27', time: '10:28', evidence: '2 JSON-LD blocks', verdict: 'Markup found' }),
  alt: (v, p) => { if (p.id === 'finding') return `${KINDS.find((k) => k.id === v.kind).label}. ${v.kind === 'product' ? PRODUCT_COPY : REASON_COPY[v.kind]} legibility.io`; const f = foundOf(v); return `${verdictHeadline(f.readable, f.reason, nameOf(v), f.detail)} Checked ${day(v.date)}, ${clock(v.time)} UTC. Evidence: ${f.detail}${/\.$/.test(f.detail) ? '' : '.'} Verdict: ${labelOf(f)}${/\.$/.test(labelOf(f)) ? '' : '.'} One homepage, before scripts run.` },
  file: (v, p) => (p.id === 'finding' ? `legibility-finding-${slug(v.kind)}-1080x1350` : `legibility-${p.id}-${slug(hostOf(v))}-${v.date}-${p.width}x${p.height}`),
}
