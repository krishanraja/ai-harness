// What Pulse really publishes, tried on its maker page. The days, the seven days' inputs and the roles were read from pulse.fractionl.ai on
// 27 December 2026 and are in brand-kits/files/pulse/. The other days are made up here, to reach the ends of the scale, and are never kept as pictures.
import { readFileSync } from 'node:fs'

const read = (f) => JSON.parse(readFileSync(new URL(`../files/pulse/${f}`, import.meta.url), 'utf8')), { data } = read('reading-2026-12-27.json'), { days: trace } = read('trace-2026-10-26-to-2026-12-27.json'), roles = read('roles-2026-12-27.json')
const day = (d, delta = '') => ({ date: d.date, score: `${d.overall}`, low: `${d.range.low}`, high: `${d.range.high}`, coverage: `${Math.round(d.coverage * 100)}`, delta, votes: Object.fromEntries(d.votes.map((x) => [x.source, { value: `${x.value}`, from: x.carried ? x.date : '' }])) })
const flat = (date, score, low, high, more = {}) => ({ date, score: `${score}`, low: `${low}`, high: `${high}`, coverage: '93', delta: '', votes: {}, ...more })
const role = (r, more = {}) => ({ role: r.role, week: roles.asOf, demand: `${r.demandDisplay}`, average: `${Math.round(roles.average)}`, measured: `${roles.measured}`, days: `${r.observedDays}`, sources: `${r.sources.length}`, ...more })
const last = data.days.at(-1), real = day(last, '-3.0'), carried = day(data.days[0])
// A day nobody has published: the figures the page keeps are checked against real days only.
const FREE = '2027-03-01', LATER = '2027-03-01T12:00:00Z'
const ends = [[0, 0, 3], [3, 0, 9], [7, 2, 14], [8, 8, 12], [29, 22, 34], [30, 26, 35], [44, 40, 49], [45, 41, 50], [59, 52, 66], [60, 55, 64], [74, 69, 79], [75, 70, 81], [92, 85, 96], [93, 88, 97], [97, 91, 100], [100, 96, 100], [100, 100, 100]]

/** Runs beside the picture: everything that stands on the scale stands at its own value, and the level has the word and the shape the site gives it. */
const seen = (doc, c, alt) => {
  const bad = [], v = c.set, q = (s) => doc.querySelector(s), plot = q('.pl-ticks')?.getBoundingClientRect(), near = (el, value, what) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, want = plot.left + (plot.width * value) / 100; if (Math.abs(x - want) > 1.6) bad.push(`${what} stands at ${(((x - plot.left) / plot.width) * 100).toFixed(1)} and is ${value}`) }
  if (!v || !plot) { if (v && c.piece === 'citation' && doc.querySelector('.mk-sentence').textContent.replace(/\u00a0/g, ' ') + ' ' + doc.querySelector('.mk-link').textContent !== alt.replace('Words for people who cannot see the picture: ', '')) bad.push('the citation is not the site’s sentence'); return bad }
  const n = Number(v.score ?? v.demand), level = n >= 75 ? 'Surging' : n >= 60 ? 'Growing' : n >= 45 ? 'Stable' : n >= 30 ? 'Cooling' : 'Contracting', num = q('.pl-num').getBoundingClientRect()
  near(q('.pl-needle'), n, 'the triangle'); if (num.left < plot.left - 4 || num.right > plot.right + 14) bad.push('the number leaves the scale')
  if (q('.pl-level').textContent !== level || !q(`.pl-level .pl-shape-${level.toLowerCase()}`)) bad.push(`the level is not ${level}`)
  if (c.piece === 'role') { near(q('.pl-average'), Number(v.average), 'the average'); return bad }
  const bar = q('.pl-bracket').getBoundingClientRect(), at = (x) => ((x - plot.left) / plot.width) * 100
  if (Math.abs(at(bar.left) - v.low) > 0.5 || Math.abs(at(bar.right) - v.high) > 0.5) bad.push(`the band runs from ${at(bar.left).toFixed(1)} to ${at(bar.right).toFixed(1)}`)
  const votes = Object.values(v.votes ?? {}).filter((x) => x.value), ticks = [...doc.querySelectorAll('.pl-mark-tick')], hollow = votes.filter((x) => x.from).length
  if (ticks.length !== votes.length) bad.push(`${ticks.length} ticks for ${votes.length} inputs`)
  ticks.forEach((t, i) => near(t, Number(votes[i].value), 'a tick'))
  if (doc.querySelectorAll('.pl-mark-tick.is-hollow').length !== hollow) bad.push(`${hollow} inputs were carried and are not all hollow`)
  if (votes.length && !doc.body.textContent.includes(`${votes.length} of 10 voting inputs`)) bad.push('the count of inputs is wrong or missing')
  if (hollow && !/carried|earlier observations|used the/.test(doc.body.textContent)) bad.push('nothing says that inputs were carried')
  return bad
}
const both = (says, set, more = {}) => ['reading', 'scale', 'citation'].map((piece) => ({ says: `${says}, ${piece}`, piece, set, ...more })), change = (o) => ({ ...real, ...o }), votes = (o) => ({ ...real, votes: { ...real.votes, ...o } })

export default { maker: {
  now: '2026-12-27T20:00:00Z', seen,
  draw: () => [
    ...data.days.flatMap((d, i) => both(`${d.date} with its inputs`, day(d), { save: i === 0 })),
    ...trace.flatMap(([date, score, low, high]) => both(`the published day ${date}`, flat(date, score, low, high), { save: false })),
    { says: 'a coverage typed with its sign', piece: 'scale', set: change({ coverage: `${real.coverage}%` }), save: false },
    ...roles.roles.map((r) => ({ says: `the role ${r.label}`, piece: 'role', set: role(r), save: r.role === 'ceo' })),
  ],
  refuse: [
    { says: 'a day that has not come', piece: 'reading', set: change({ date: '2026-12-28' }), why: /has not come/ },
    { says: 'a day before the present method', piece: 'reading', set: change({ date: '2026-10-25' }), why: /older method/ },
    { says: 'a reading outside its band', piece: 'reading', set: change({ low: '48' }), why: /inside its band/ },
    { says: 'a figure Pulse did not publish that day', piece: 'citation', set: change({ score: '46' }), why: /Pulse published 47/ },
    { says: 'a reading over 100', piece: 'scale', set: change({ score: '101' }), why: /whole number from 0 to 100/ },
    { says: 'one input left out', piece: 'reading', set: votes({ sec_edgar: { value: '', from: '' } }), why: /own sums/ },
    { says: 'one input typed wrong', piece: 'reading', set: votes({ adzuna: { value: '4.3' } }), why: /own sums/ },
    { says: 'a carried input not marked', piece: 'reading', set: { ...carried, votes: Object.fromEntries(Object.entries(carried.votes).map(([k, x]) => [k, { value: x.value }])) }, why: /data coverage/ },
    { says: 'an input carried too long', piece: 'reading', set: votes({ newsapi: { value: '60', from: '2026-12-20' } }), why: /never carried/ },
    { says: 'an input carried from the future', piece: 'reading', set: votes({ newsapi: { value: '60', from: '2026-12-29' } }), why: /carried from a day before/ },
    { says: 'a change that is not a number', piece: 'reading', set: change({ delta: 'up a bit' }), why: /The change is a number/ },
    { says: 'a change the scale cannot hold', piece: 'reading', set: change({ delta: '-60' }), why: /outside 0 to 100/ },
    { says: 'words that are not a citation', piece: 'citation', set: change({ paste: 'Forty-seven, stable.' }), why: /not a citation/ },
    { says: 'nothing filled in', piece: 'reading', set: {}, why: /The date/ },
    { says: 'a role from one day', piece: 'role', set: role(roles.roles[0], { days: '1' }), why: /single day/ },
    { says: 'an average that cannot be', piece: 'role', set: role(roles.roles[0], { average: '5' }), why: /cannot be/ },
  ],
} }
export const later = { maker: { now: LATER, seen, draw: () => [
  ...ends.flatMap(([s, l, h]) => ['reading', 'scale', 'citation'].map((piece) => ({ says: `${s} with a band of ${l} to ${h}, ${piece}`, piece, set: flat(FREE, s, l, h, { delta: s > 50 ? '+12.4' : '' }), save: [0, 60, 97, 100].includes(s) && piece !== 'citation' }))),
  ...[0, 9, 45, 60, 91, 100].flatMap((a) => [0, 45, 60, 97, 100].filter((n) => Math.abs((a * 6 - n) / 5 - 50) <= 51).map((n) => ({ says: `a role at ${n} against ${a}`, piece: 'role', set: role(roles.roles[5], { demand: `${n}`, average: `${a}`, week: FREE, sources: '1' }), save: n === 97 && a === 91 }))),
], refuse: [] } }
