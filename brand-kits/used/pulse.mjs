// How somebody uses Pulse's kit: another day in every template that shows a reading, and the web pieces with other readings.
const NAMES = ['Contracting', 'Cooling', 'Stable', 'Growing', 'Surging']
const level = (v) => NAMES[v < 30 ? 0 : v < 45 ? 1 : v < 60 ? 2 : v < 75 ? 3 : 4]
// Where the figures come from: the days Pulse published from 26 October to 27 December 2026 (brand-kits/files/pulse/trace-…json, read from the site's own
// answer), and the values where the site's code changes what it draws: 0, 45, 60, 97 and 100, and an input carried from an earlier day.
const cite = (value, low, high, date, coverage, past = '') => [
  { box: 'The citation', what: 'the citation and its round brackets', told: /round brackets[\s\S]*Overpass/, text: `${past}Fractional Working Index (FWI), Pulse by Fractionl. ${value} (band ${low} to ${high}), ${level(value)}, as of ${date}. Data coverage ${coverage}%.` },
  { box: 'The address', what: 'the address of that day', told: /address/i, to: (b) => ({ text: b.text.replace('2026-12-27', '2026-09-22') }) }]
const PAST = 'Historical reading. '
const CITED = [['a low reading, long past', [26, 21, 31, '22 September 2026', 92.5, PAST]], ['the highest reading, long past', [100, 94, 100, '22 September 2026', 100, PAST]], ['tomorrow’s reading', [45, 41, 50, '28 December 2026', 100]]]

export default {
  // Figures stand on the printed scale, as they do on the site.
  over: ['The scale'],
  first: ['0A1B3D', 'F2CCC6'],
  // The font has no round brackets, so a pasted citation takes a second face for them by hand, and the note says so.
  mixed: [/\(band/, /\(FWI\)/],
  slides: [
    ...CITED.flatMap(([says, of]) => [['deck', 5], ['one-pager', 1]].map(([template, slide]) => ({ template, slide, says: `the citation of ${says}, pasted`, gone: [/27 December|2026-12-27/], do: cite(...of) }))),
    { template: 'deck', slide: 3, says: 'scores of 0, 100 and 38, and other weights', gone: [/27 December/], do: [
      ...[[100, '33.3%'], [0, '100%'], [38, '12.5%']].flatMap(([v, wt], i) => [{ box: `Score ${i + 1}`, told: /scores/, what: 'the scores', text: String(v) }, { box: `Weight ${i + 1}`, told: /weights/i, what: 'the weights', text: wt }]),
      { box: /^US fractional leadership, 27/, told: /date at the foot/i, what: 'the date at the foot', text: 'US fractional leadership, 22 September 2026' }] },
    { template: 'deck', slide: 4, says: 'the readings 0, 45, 60, 97, 100 and a day with none', gone: [/27 December|2[1-6] December/], do: [
      ...[[0, 0, 6], [45, 41, 50], [60, 55, 64], [97, 91, 100], [100, 94, 100], null, [29, 24, 35]].flatMap((v, i) => [['Day', `${10 + i} September`, /the day/], ['Reading', v ? String(v[0]) : 'No reading', /No reading|the reading/], ['Band', v ? `${v[1]} to ${v[2]}` : ' ', /limits/], ['Level', v ? level(v[0]) : ' ', /level/i]].map(([n, text, told]) => ({ box: `${n}, row ${i + 1}`, told, what: n, text }))),
      { box: /27 December 2026/, told: /date at the foot/i, what: 'the date at the foot', to: (b) => ({ text: b.text.replace('27 December', '16 September') }) }] },
  ],
  // Every view and link, at its address and as something to do. On a phone the views stand in PhoneBar and the rest in the header's menu.
  nav: {
    examples: { Header: {}, PhoneBar: { only: 'phone' }, Footer: {} },
    cases: [
      { says: 'Header and PhoneBar, with six views', all: ['Index', 'Roles', 'Signals', 'Days', 'Sources', 'Ask', 'Guide', 'Sign in'], current: 'Index', of: (h, P, to) => { const e = (label) => (typeof to(label) === 'string' ? { label, href: to(label) } : { label, onAct: to(label) }), views = ['Index', 'Roles', 'Signals', 'Days', 'Sources', 'Ask'].map(e); return h('div', null, h(P.Header, { views, links: ['Guide', 'Sign in'].map(e), current: 'Index' }), h('div', { style: { height: 300 } }), h(P.PhoneBar, { views, current: 'Index' })) } },
      { says: 'Header and PhoneBar, with a view of the menu open', all: ['Index', 'Roles', 'Signals', 'Ask'], current: 'Signals', of: (h, P, to) => { const e = (label) => (typeof to(label) === 'string' ? { label, href: to(label) } : { label, onAct: to(label) }), views = ['Index', 'Roles', 'Signals', 'Ask'].map(e); return h('div', null, h(P.Header, { views, links: [], current: 'Signals' }), h('div', { style: { height: 300 } }), h(P.PhoneBar, { views, current: 'Signals' })) } },
      { says: 'Header and PhoneBar, with nothing given', ways: ['nothing given'], current: 'Index', of: (h, P) => h('div', null, h(P.Header, { current: 'Index' }), h('div', { style: { height: 300 } }), h(P.PhoneBar, { current: 'Index' })) },
      { says: 'Footer', all: ['Terms', 'Privacy'], of: (h, P, to) => h(P.Footer, { links: ['Terms', 'Privacy'].map((label) => (typeof to(label) === 'string' ? { label, href: to(label) } : { label, onAct: to(label) })) }) },
    ],
  },
  web: (h, P) => {
    const base = P.reading20261227, copy = (f) => { const d = JSON.parse(JSON.stringify(base)); f(d); return d }
    const at = (v, low, high, asOf, cov = 100) => copy((d) => { d.asOf = asOf; d.today.overall = v; d.today.range = { low, high }; d.today.delta30d = v > 50 ? 12.4 : -21.3; const last = d.days[d.days.length - 1]; last.date = asOf; last.overall = v; last.range = { low, high }; last.coverage = cov; d.days.forEach((x, i) => { if (i < d.days.length - 1) x.date = `2026-09-${String(10 + i).padStart(2, '0')}` }) })
    const pad = { paddingLeft: innerWidth < 1024 ? 16 : innerWidth < 1280 ? 28 : 40, paddingRight: innerWidth < 1024 ? 16 : innerWidth < 1280 ? 28 : 40, paddingTop: 24, paddingBottom: 24 }, small = innerWidth < 1024
    const list = [['47, as published', base], ['26, Contracting', at(26, 21, 31, '2026-09-22')], ['0', at(0, 0, 6, '2026-09-22', 40)], ['45, on the edge of Stable', at(45, 41, 50, '2026-09-22')], ['60, on the edge of Growing', at(60, 55, 64, '2026-09-22')], ['97', at(97, 91, 100, '2026-09-22')], ['100', at(100, 94, 100, '2026-09-22', 92.5)]]
    return [
      ...list.flatMap(([says, data]) => [{ says: `Reading ${says}`, class: 'pl-root', style: pad, of: h(P.Reading, { data, compact: small }) }, { says: `CitationBand ${says}`, class: 'pl-root', style: { ...pad, paddingTop: 0, paddingBottom: 0 }, of: h(P.CitationBand, { data }) }]),
      { says: 'SevenDays', class: 'pl-root', style: pad, of: h(P.SevenDays, { data: list.at(-1)[1], mobile: small }) },
      { says: 'VoteChart', class: 'pl-root', style: pad, of: h(P.VoteChart, { data: copy((d) => { d.today.demand.score = 100; d.today.supply.score = null; d.days[d.days.length - 1].votes.forEach((v, i) => { v.value = [0, 100, 99.9, 12.3][i % 4]; if (i % 3 === 0) { v.carried = true; v.date = '2026-09-28' } }) }) }) },
      { says: 'VoteChart while it waits', class: 'pl-root', style: pad, of: h(P.VoteChart, { data: null }) },
      { says: 'Scale with the longest names', class: 'pl-root', style: pad, of: h(P.Scale, { title: 'Weights for this reading', band: { low: 0, high: 100 }, reading: 100 }, h(P.Row, { name: 'LinkedIn profile estimate · 14-day median', value: 100, carriedFrom: '2026-09-28' }), h(P.Row, { name: 'Executive availability', note: 'Availability pillar', kind: 'pillar', weight: 33.3, value: 0 })) },
      ...['Contracting', 'Surging'].map((level) => ({ says: `Scale at ${level}`, class: 'pl-root', style: pad, of: h(P.Scale, { zones: true, names: false, level }) })),
      ...['index-title', 'page-title', 'section-large', 'section'].map((size) => ({ says: `Headline ${size}`, class: 'pl-root', style: pad, of: h(P.Headline, { size }, 'Interpretation of executive availability across fractional leadership') })),
      { says: 'Buttons', class: 'pl-root', style: { ...pad, display: 'flex', flexWrap: 'wrap', gap: 12 }, of: ['ink', 'line'].map((variant) => h(P.Button, { key: variant, variant, label: 'Ask about my own situation', arrow: true })) },
      { says: 'Field', class: 'pl-root', style: pad, of: h(P.Field, { label: 'What would you like to ask about the index?', hint: 'One question of up to 300 letters, in your own words.', error: 'Write a question before you send it.', ask: 'Ask' }) },
      { says: 'Notice', class: 'pl-root', style: pad, of: h(P.Notice, { action: 'Try again' }, 'The latest reading could not be retrieved. The reading shown here is from 22 September 2026.') },
      { says: 'Badges', class: 'pl-root', style: { ...pad, display: 'flex', flexWrap: 'wrap', gap: 16 }, of: [100, 0, null].flatMap((reading, i) => ['line', 'card'].map((size) => h(P.Badge, { key: `${i}${size}`, reading, size }))) },
    ]
  },
  // The column of names and the space beside it, as the README and tokens.css give them.
  pages: { 'a page from tokens.css alone': '<div style="padding:24px var(--page-side);display:flex;flex-wrap:wrap;column-gap:var(--gap);font:400 16px/1.5 var(--font-text);color:var(--ink);background:var(--paper)"><div style="flex:0 0 var(--names)"><h1 class="pulse-page-title" style="margin:0">The method</h1></div><p style="flex:1 1 300px;margin:16px 0 0">The index is one number from 0 to 100, published once a day.</p></div>' },
}
