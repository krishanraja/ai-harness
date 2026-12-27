// Pulse's boxes, what has to be true of them, and the four pictures. A reading is true only as a set, so a person types figures and never a level, a place or a tick.
import data from './data.json'
import { createElement as h, esc, raw } from '../shell/jsx'
import { misfits } from '../shell/frame'
import { Field, Mark, Numeral, Row, Ruler, ZoneShape } from 'site/src/components/scale/scale'
import { ReadingHero } from 'site/src/components/reading/ReadingHero'
import { readingCopy } from 'site/src/lib/readingCopy'
import { label } from 'site/supabase/functions/_shared/calculation'
import { band, CARRY_FORWARD_DAYS, compositeFromVotes, coverageFor, COMPLETENESS_WEIGHTS_V2, MEDIAN_VOTE_SOURCES, METHOD_V2_EFFECTIVE, V2_SOURCES, validVotes } from 'site/supabase/functions/_shared/fwi-method'
import { citationText } from 'site/supabase/functions/_shared/publication'
import { calendarDay, isDueReading } from 'site/supabase/functions/_shared/reading'
import { inputNames } from 'site/supabase/functions/_shared/input-names'
import { ROLES } from 'site/supabase/functions/_shared/role-windows'

const now = () => new Date(globalThis.makerNow ?? Date.now()), INPUTS = Object.keys(V2_SOURCES), VOTERS = INPUTS.length
/** A whole number from 0 to 100, with or without the sign for per cent the site writes after it. */
const whole = (t) => { const n = String(t ?? '').trim().replace(/\s*%$/, ''); return /^\d{1,3}$/.test(n) && Number(n) <= 100 ? Number(n) : null }
const long = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const CITE = /(\d{1,3}) \(band (\d{1,3}) to (\d{1,3})\), \w+,\s+as of (\d{1,2} \w+ \d{4})\.\s+Data coverage (\d{1,3})%/
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const iso = (words) => { const [d, m, y] = words.split(' '); return `${y}-${String(MONTHS.indexOf(m) + 1).padStart(2, '0')}-${d.padStart(2, '0')}` }

/** The figures as the site holds them. */
const votesOf = (v) => INPUTS.flatMap((source) => { const r = v.votes?.[source]; if (!r?.value) return []; const asOf = r.from || v.date; return [{ source, pillar: V2_SOURCES[source], value: Number(r.value), asOf, date: asOf, carried: asOf !== v.date }] })
const deltaOf = (v) => (/^(no|none|-)?$/i.test(String(v.delta ?? '').trim()) ? null : Number(String(v.delta).replace(/[−–]/g, '-').replace('+', '')))
const dataOf = (v) => { const votes = votesOf(v), range = { low: whole(v.low), high: whole(v.high) }, overall = whole(v.score)
  return { asOf: v.date, today: { overall, range, delta30d: deltaOf(v), demand: { delta30d: null }, comparedWith: null }, monthly: { confidence: [whole(v.coverage) / 100] }, receipt: { count: votes.length, possible: VOTERS, link: data.link, votes }, days: [{ date: v.date, overall, range, votes }] } }
const cited = (v) => citationText(v.date, whole(v.score), { low: whole(v.low), high: whole(v.high) }, whole(v.coverage) / 100, now())

const FIGURES = (extra) => [
  { id: 'paste', kind: 'lines', label: 'The citation, if you have it', hint: 'Press Copy citation on the site and paste it here. It fills in the date, the reading, the band and the coverage.' },
  { id: 'date', kind: 'date', label: 'Date', half: true }, { id: 'score', kind: 'number', label: 'Reading', half: true },
  { id: 'low', kind: 'number', label: 'Band, lower limit', half: true }, { id: 'high', kind: 'number', label: 'Band, upper limit', half: true },
  { id: 'coverage', kind: 'number', label: 'Data coverage, per cent', half: true },
  ...(extra ? [{ id: 'delta', label: 'Change over 30 days', half: true, hint: 'Leave it empty if the site shows none.' },
    { id: 'votes', kind: 'table', label: 'The voting inputs', hint: 'The site lists them under “Weights for this reading”. Give a date only where it says “Carried from”. Leave all ten empty to draw no ticks.', columns: [{ id: 'value', label: 'Value', kind: 'number' }, { id: 'from', label: 'Carried from', kind: 'date' }], rows: INPUTS.map((id) => ({ id, label: inputNames[id] })) }] : []),
]
const ROLE = [
  { id: 'role', kind: 'choice', label: 'Role', options: Object.entries(ROLES).map(([id, l]) => ({ id, label: l })) },
  { id: 'week', kind: 'date', label: 'Week ending', half: true }, { id: 'demand', kind: 'number', label: 'Its score', half: true },
  { id: 'average', kind: 'number', label: 'Average of the roles', half: true }, { id: 'measured', kind: 'number', label: 'Roles in the average', half: true },
  { id: 'days', kind: 'number', label: 'Days observed, of 7', half: true }, { id: 'sources', kind: 'number', label: 'Sources', half: true },
]
const pieces = [
  { id: 'reading', title: 'One day’s reading', width: 1080, height: 1350, zoom: 2, edge: 28, says: 'A tall post with the number at its own place on the scale, as the site shows it on a phone.', fields: FIGURES(true) },
  { id: 'scale', title: 'The scale, wide', width: 1600, height: 900, zoom: 1.5, edge: 32, says: 'The reading as the site shows it on a computer. For a slide, a page or a wide post.', fields: FIGURES(true) },
  { id: 'citation', title: 'The citation', width: 1080, height: 1080, edge: 60, says: 'The sentence to quote, word for word, on the ink ground.', fields: FIGURES(false) },
  { id: 'role', title: 'One role', width: 1080, height: 1350, zoom: 2, edge: 28, says: 'How one role compares with the others over seven days. The figures are on the site under My role.', fields: ROLE },
]

function readingWrongs(v, extra) {
  const bad = [], no = (field, say, missing = false) => bad.push({ field, say, missing }), today = now().toISOString().slice(0, 10)
  if (v.paste && !CITE.test(v.paste)) no('paste', 'This is not a citation from the site. Copy the whole sentence, or empty this box and type the figures.')
  if (!v.date) no('date', 'The date.', true)
  else if (!calendarDay(v.date)) no('date', 'This is not a date.')
  else if (v.date > today) no('date', 'This day has not come yet, so it has no reading.')
  else if (v.date < METHOD_V2_EFFECTIVE) no('date', `Readings before ${long(METHOD_V2_EFFECTIVE)} used an older method and have no band. This page does not draw them.`)
  for (const [id, name] of [['score', 'The reading'], ['low', 'The lower limit of the band'], ['high', 'The upper limit of the band'], ['coverage', 'The data coverage']]) if (!String(v[id] ?? '').trim()) no(id, `${name}.`, true); else if (whole(v[id]) === null) no(id, `${name} is a whole number from 0 to 100.`)
  if (bad.length) return bad
  const score = whole(v.score), low = whole(v.low), high = whole(v.high)
  if (low > score || high < score) no(low > score ? 'low' : 'high', `A reading always stands inside its band, and ${score} is not between ${low} and ${high}.`)
  const known = data.trace.find(([d]) => d === v.date)
  if (known && (known[1] !== score || known[2] !== low || known[3] !== high)) no('score', `On ${long(v.date)} Pulse published ${known[1]}, with a band of ${known[2]} to ${known[3]}.`)
  if (!extra || bad.length) return bad
  const d = deltaOf(v)
  if (d !== null && (!Number.isFinite(d) || Math.abs(d) > 100 || !/^[+\-−–]?\d{1,3}(\.\d)?$/.test(String(v.delta).trim()))) no('delta', 'The change is a number such as -3.0 or +1.4.')
  else if (d !== null && (score - d < -0.5 || score - d > 100.5)) no('delta', `A change of ${v.delta} would put the earlier reading outside 0 to 100.`)
  const typed = INPUTS.filter((s) => v.votes?.[s]?.value || v.votes?.[s]?.from)
  for (const s of typed) { const r = v.votes[s], name = inputNames[s], keep = MEDIAN_VOTE_SOURCES[s] ?? CARRY_FORWARD_DAYS
    if (!r.value) no('votes', `${name} has a date and no value.`)
    else if (!/^\d{1,3}(\.\d)?$/.test(r.value.trim()) || Number(r.value) > 100) no('votes', `${name} is a number from 0 to 100, with one decimal at most.`)
    else if (r.from && (!calendarDay(r.from) || r.from > v.date)) no('votes', `${name} is carried from a day before ${long(v.date)}.`)
    else if (r.from && !validVotes([{ source: s, pillar: V2_SOURCES[s], value: Number(r.value), asOf: r.from, carried: r.from !== v.date }], v.date, 'api')) no('votes', `${name} is never carried for more than ${keep - 1} days.`) }
  if (!typed.length || bad.length) return bad
  // The site's own sums. A value left out or typed wrong shows here.
  const votes = votesOf(v), sum = compositeFromVotes(votes).raw + data.link, b = band(votes, data.link, v.date)
  if (Math.abs(sum - score) > 0.6) no('votes', `These ${votes.length} inputs come to ${Math.round(sum)} by the site’s own sums, and the reading is ${score}. Check each value, and whether one is missing.`)
  else if (Math.abs(b.low - low) > 1 || Math.abs(b.high - high) > 1) no('votes', `These inputs give a band of ${b.low} to ${b.high} by the site’s own sums, and the band is ${low} to ${high}. Check each value.`)
  else { const fresh = votes.filter((x) => !x.carried).map((x) => x.source), context = Object.keys(COMPLETENESS_WEIGHTS_V2).filter((s) => !V2_SOURCES[s]), least = Math.round(coverageFor(fresh) * 100), most = Math.round(coverageFor([...fresh, ...context]) * 100), c = whole(v.coverage)
    if (c < least - 1 || c > most + 1) no('votes', `With ${fresh.length} inputs observed that day, the data coverage is between ${least}% and ${most}%, and the box says ${c}%. Check which inputs say “Carried from”.`) }
  return bad
}
function roleWrongs(v) {
  const bad = [], no = (field, say, missing = false) => bad.push({ field, say, missing })
  if (!v.role) no('role', 'The role.', true)
  if (!v.week) no('week', 'The day the week ends.', true); else if (v.week > now().toISOString().slice(0, 10)) no('week', 'This day has not come yet.')
  for (const [id, name, from, to] of [['demand', 'The score', 0, 100], ['average', 'The average', 0, 100], ['measured', 'The number of roles', 2, Object.keys(ROLES).length], ['days', 'The number of days', 2, 7], ['sources', 'The number of sources', 1, 2]]) if (!String(v[id] ?? '').trim()) no(id, `${name}.`, true); else if (whole(v[id]) === null || Number(v[id]) < from || Number(v[id]) > to) no(id, id === 'days' && Number(v[id]) === 1 ? 'The site makes no comparison from a single day, so this page does not either.' : `${name} is a whole number from ${from} to ${to}.`)
  if (bad.length) return bad
  const n = whole(v.measured), mine = whole(v.demand), rest = (whole(v.average) * n - mine) / (n - 1)
  if (rest < -1.5 || rest > 101.5) no('average', `With ${n} roles and a score of ${mine}, the average cannot be ${v.average}.`)
  return bad
}

const name = (cls = '') => raw(`<p class="mk-name ${cls}"><svg viewBox="0 0 34 12" aria-hidden="true"><path d="M0 4.5h34v3H0zM0 0h3v12H0zM31 0h3v12h-3z"/><circle cx="19" cy="6" r="6"/></svg>Pulse by Fractionl</p>`)
const nowrap = (d) => raw(`<span style="white-space:nowrap">${esc(d)}</span>`)
const hero = (v, compact) => { const d = dataOf(v); return h(ReadingHero, { data: d, compact, isLoading: false, refreshing: false, level: label(d.today.overall), coverage: whole(v.coverage), carry: readingCopy({ ...d, receipt: d.receipt }).carry?.replace(' See Sources for the dates.', '') ?? null, // a picture has no Sources to open
    onRefresh() {} }) }
const full = (v) => (whole(v.high) === 100 ? ' mk-hundred' : '')
const past = (v) => !isDueReading(v.date, now())
const draw = {
  reading: (v) => h('div', { className: `pl-root mk mk-tall${full(v)}` }, h('div', { className: 'mk-head' }, name(), nowrap(long(v.date))), h('h1', null, 'Fractional', h('br'), 'Working Index'), h('p', { className: 'mk-what' }, past(v) ? 'Historical reading. ' : '', 'US fractional leadership, 0 to 100'), hero(v, true), h('p', { className: 'mk-foot' }, 'pulse.fractionl.ai')),
  scale: (v) => h('div', { className: `pl-root mk mk-wide${full(v)}` }, h('div', { className: 'mk-head' }, h('h1', null, 'Fractional Working Index'), nowrap(long(v.date))), h('p', { className: 'mk-what' }, past(v) ? 'Historical reading. ' : '', 'US fractional leadership, on a scale from 0 to 100'), hero(v, false), h('div', { className: 'mk-head mk-end' }, name(), h('b', null, 'pulse.fractionl.ai'))),
  citation: (v) => { const all = cited(v), link = all.slice(all.lastIndexOf(' ') + 1), day = long(v.date), words = all.slice(0, -link.length - 1)
    return h('div', { className: 'pl-root on-ink mk mk-cite' }, name(), h('p', { className: 'mk-sentence' }, raw(esc(words).replace(day, `<span style="white-space:nowrap">${day}</span>`).replace(/(\d+ \(band \d+ to \d+\),|Data coverage \d+%\.|as of <span)/g, (m) => (m.endsWith('<span') ? 'as\u00a0of\u00a0<span' : `<span style="white-space:nowrap">${m}</span>`)))), h('p', { className: 'mk-link' }, raw(esc(link).replace('/?', '/<wbr>?')))) },
  role: (v) => { const n = whole(v.demand), a = whole(v.average), l = label(n), who = ROLES[v.role]
    return h('div', { className: 'pl-root mk mk-tall mk-role' }, h('div', { className: 'mk-head' }, name(), nowrap(`Week ending ${long(v.week)}`)), h('h1', null, who, h('br'), 'demand'),
      h('section', { className: 'pl-plot pl-plot-today' }, h(Ruler, { zones: true, current: l }), h(Field, { grid: 'edges', average: a }, h('div', { className: 'pl-row pl-row-reading' }, h('div', { className: 'pl-g pl-facts' }, h('p', { className: 'pl-level' }, h(ZoneShape, { name: l }), l)), h('div', { className: 'pl-c pl-reading', style: { '--v': n } }, h(Numeral, { value: n }))), h(Row, { className: 'pl-row-strip', gutter: raw(`<span class="mk-average${a < 10 ? ' is-first' : a > 90 ? ' is-last' : ''}" style="--v:${a}">Average ${a}</span>`) }))),
      h('p', { className: 'mk-says' }, `Over seven days, ${who} demand scored ${n} against an average of ${a} across ${v.measured} roles.`), h('p', { className: 'mk-what' }, `US advertised demand. ${v.days} of 7 days observed, ${v.sources} ${Number(v.sources) === 1 ? 'source' : 'sources'}.`), h('p', { className: 'mk-foot' }, 'pulse.fractionl.ai')) },
}
const day = data.days.at(-1), r0 = data.roles.roles[0], text = (n) => String(n)
const fill = (d, delta) => ({ date: d.date, score: text(d.overall), low: text(d.range.low), high: text(d.range.high), coverage: text(Math.round(d.coverage * 100)), delta, votes: Object.fromEntries(d.votes.map((x) => [x.source, { value: text(x.value), from: x.carried ? x.date : '' }])) })

export default {
  root: '', pieces, fields: (v, p) => p.fields, misfits, days: data.days.map((d) => fill(d, '')),
  heard: (v, id) => { const m = id === 'paste' && CITE.exec(v.paste ?? ''); if (m) Object.assign(v, { score: m[1], low: m[2], high: m[3], date: iso(m[4]), coverage: m[5] }) },
  check: (v, p) => (p.id === 'role' ? roleWrongs(v) : readingWrongs(v, p.id !== 'citation')),
  draw: (v, p) => String(draw[p.id](v)),
  example: (id) => (id === 'role' ? { role: r0.role, week: data.roles.asOf, demand: text(r0.demandDisplay), average: text(Math.round(data.roles.average)), measured: text(data.roles.measured), days: text(r0.observedDays), sources: text(r0.sources.length) } : fill(day, data.delta.toFixed(1))),
  alt: (v, p) => (p.id === 'role' ? `Over seven days to ${long(v.week)}, ${ROLES[v.role]} demand scored ${v.demand} against an average of ${v.average} across ${v.measured} roles. Pulse by Fractionl.` : cited(v)),
  file: (v, p) => (p.id === 'role' ? `pulse-role-${v.role}-${v.week}-1080x1350` : `pulse-${p.id}-${v.date}-${p.width}x${p.height}`),
}
