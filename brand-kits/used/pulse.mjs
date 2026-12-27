// How somebody uses Pulse's kit: another day in every template that shows a reading, and the web pieces with other readings.
const nth = (group, n) => (b, all) => b.group === group && all.filter((x) => x.group === group).indexOf(b) === n
const NAMES = ['Contracting', 'Cooling', 'Stable', 'Growing', 'Surging']
const level = (v) => NAMES[v < 30 ? 0 : v < 45 ? 1 : v < 60 ? 2 : v < 75 ? 3 : 4]
// The template's own places on its scale: where 0 is, how wide it is, and the size of its number.
const PLACES = { 'reading-card-1080x1350': [1, 60, 960], deck: [2, 64, 1472], 'one-pager': [1, 80, 1080] }

/** Another day, changing only what the note says to change. */
const day = (template, says, { value, low, high, date, votes, count = 10, coverage = 100 }) => {
  const [slide, x, w] = PLACES[template], at = (v) => x + (v * w) / 100, name = level(value), short = date.replace(/ \d{4}$/, '')
  return { template, slide, says, gone: [...(value === 47 ? [] : [/\b47\b/]), ...(low === 42 ? [] : [/\b42\b/]), ...(high === 51 ? [] : [/\b51\b/]), /27 December/, ...(name === 'Stable' ? [] : template === 'one-pager' ? [] : [/^Stable$[\s\S]*^Stable$/m])], do: [
    { box: /^27 December 2026$/, what: 'the date', told: /date/i, text: date },
    // Near either end the whole number stays inside the scale, as the note says.
    { box: nth('The reading', 1), what: 'the number', told: /number/i, to: (b) => { const half = String(value).length * b.size * 0.29; return { text: String(value), dx: Math.min(x + w - half, Math.max(x + half, at(value))) - at(47) } } },
    { box: nth('The reading', 0), what: 'the triangle', told: /triangle/, dx: at(value) - at(47) },
    { box: nth('The reading', 3), what: 'the thin mark on the bar', told: /mark/, dx: at(value) - at(47) },
    { box: (b, all) => b.name === 'The band' || nth('The band', 0)(b, all), what: 'the tinted band', told: /band/, x: at(low), w: at(high) - at(low) },
    { box: nth('The reading', 2), what: 'the bar', told: /\bbar\b/, x: at(low), w: at(high) - at(low) },
    { box: nth('The reading', 4), what: 'the lower limit', told: /limits/, to: () => (at(low) - 60 < x ? { drop: true } : { text: String(low), dx: at(low) - at(42) }) },
    { box: nth('The reading', 5), what: 'the upper limit', told: /limits/, to: () => (at(high) + 60 > x + w ? { drop: true } : { text: String(high), dx: at(high) - at(51) }) },
    { box: (b) => b.group === 'Level names' && b.text === name, what: 'the name in bold', told: /bold/, to: () => ({ bold: true, colour: '0A1B3D' }) },
    { box: (b) => b.group === 'Level names' && b.text === 'Stable' && name !== 'Stable', maybe: true, what: 'the name in bold', told: /bold/, to: () => ({ bold: false }) },
    ...(template === 'one-pager' ? [] : [
      { box: nth('The level', 1), what: 'the level', told: /level/i, text: name },
      ...(name === 'Stable' ? [] : [{ box: nth('The level', 0), what: 'the shape of the level', told: /shape/, drop: true },
        { box: `Shape for ${name}`, what: 'the shape of the level', told: /shape/, x: template === 'deck' ? 64 : 60, y: template === 'deck' ? 712 : 1160 }])]),
    { group: 'The voting inputs', what: 'the ticks', told: /ticks/, to: (b, k) => (votes ? { x: at(votes[k]) - b.w / 2 } : { drop: true }) },
    { box: /^10 of 10 voting inputs$/, maybe: true, what: 'how many inputs voted', told: /10 of 10/, text: `${count} of 10 voting inputs` },
    { box: /^Band 42 to 51$/, maybe: true, what: 'the line that names the band', told: /band/i, text: `Band ${low} to ${high}` },
    { box: /^Band 42 to 51\. 100%/, maybe: true, what: 'the coverage', told: /coverage/, text: `Band ${low} to ${high}. ${coverage}% data coverage. US fractional leadership.` },
    { box: /^10 of 10 voting inputs\./, maybe: true, what: 'the coverage', told: /coverage/, text: `${count} of 10 voting inputs. Band ${low} to ${high}. ${coverage}% data coverage.` },
    ...(template === 'one-pager' ? cite(value, low, high, date, coverage) : []),
  ], short }
}
/** The sentence the site's own button copies, pasted whole. */
const cite = (value, low, high, date, coverage) => [
  { box: /^Fractional Working Index \(FWI\)/, what: 'the brackets of a pasted citation, which lose their round shape', told: /round brackets in Overpass/, text: `Fractional Working Index (FWI), Pulse by Fractionl. ${value} (band ${low} to ${high}), ${level(value)}, as of ${date}. Data coverage ${coverage}%.` },
  { box: /^https:\/\/pulse\.fractionl\.ai/, what: 'the address of that day', told: /address/i, to: (b) => ({ text: b.text.replace('2026-12-27', '2026-09-22') }) }]

// 22 December as Pulse published it, and three days nobody has had yet: a low one, and the two ends of the scale.
const DAYS = [
  ['22 December: 49, one input short', { value: 49, low: 44, high: 54, date: '22 December 2026', votes: [39, 41, 88, 100, 62, 40, 58, 47, 52], count: 9, coverage: 93 }],
  ['a low reading: 26, Contracting', { value: 26, low: 21, high: 31, date: '22 September 2026', votes: [12, 14, 30, 41, 22, 19, 28, 33, 25, 9] }],
  ['the lowest reading: 0', { value: 0, low: 0, high: 6, date: '22 September 2026' }],
  ['the highest reading: 100', { value: 100, low: 94, high: 100, date: '22 September 2026' }],
]

export default {
  // Figures stand on the printed scale, as they do on the site.
  over: ['The scale'],
  first: ['0A1B3D', 'F2CCC6'],
  slides: [
    ...Object.keys(PLACES).flatMap((t) => DAYS.map(([says, d]) => day(t, says, d.votes && d.votes.length < 10 ? { ...d, votes: [...d.votes, d.votes[0]] } : d))),
    { template: 'citation-card-1080x1080', says: 'another day’s citation, pasted', gone: [/27 December|2026-12-27/], do: cite(26, 21, 31, '22 September 2026', 100) },
    { template: 'deck', slide: 5, says: 'another day’s citation, pasted', gone: [/27 December|2026-12-27/], do: cite(26, 21, 31, '22 September 2026', 100) },
    { template: 'deck', slide: 3, says: 'scores of 0, 100 and 38, and other weights', gone: [/27 December/], do: [
      ...[['Hiring activity', 100, '33.3%'], ['Executive availability', 0, '100%'], ['Market interest', 38, '12.5%']].flatMap(([g, v, wt]) => [{ box: (b) => b.group === g && /^\d+$/.test(b.text ?? ''), told: /score|number/i, what: 'the scores', text: String(v) }, { box: (b) => b.group === g && /^Weight/.test(b.text ?? ''), told: /weight/i, what: 'the weights', text: `Weight ${wt}` }, { box: (b) => b.group === g && b.text === undefined, told: /diamond/, what: 'the diamonds', to: (b) => ({ x: 640 + v * 8.96 - b.w / 2 }) }]),
      { box: /^US fractional leadership, 27/, told: /date/i, what: 'the date at the foot', text: 'US fractional leadership, 22 September 2026' }] },
    { template: 'deck', slide: 4, says: 'readings of 0, 100 and 26', gone: [/27 December|Dec 27/], do: [
      ...[100, 0, 26, 47, 99, 61, 8].flatMap((v, i) => { const g = `${21 + i} December`, a = (n) => 340 + n * 11.96; return [{ box: (b) => b.group === g && /^Dec/.test(b.text ?? ''), told: /days/, what: 'the days', text: `Sep ${10 + i}` }, { box: (b) => b.group === g && /^\d+$/.test(b.text ?? ''), told: /numbers/, what: 'the numbers', text: String(v) }, { box: (b, all) => nth(g, 2)(b, all), told: /bar/, what: 'the bars', x: a(Math.max(0, v - 5)), w: a(Math.min(100, v + 5)) - a(Math.max(0, v - 5)) }, { box: (b, all) => nth(g, 3)(b, all), told: /dot/, what: 'the dots', to: (b) => ({ x: a(v) - b.w / 2 }) }] }),
      { box: /27 December 2026/, told: /date/i, what: 'the date at the foot', to: (b) => ({ text: b.text.replace('27 December', '16 September') }) }] },
  ],
  web: (h, P) => {
    const base = P.reading20261227, copy = (f) => { const d = JSON.parse(JSON.stringify(base)); f(d); return d }
    const at = (v, low, high, asOf, cov = 100) => copy((d) => { d.asOf = asOf; d.today.overall = v; d.today.range = { low, high }; d.today.delta30d = v > 50 ? 12.4 : -21.3; const last = d.days[d.days.length - 1]; last.date = asOf; last.overall = v; last.range = { low, high }; last.coverage = cov; d.days.forEach((x, i) => { if (i < d.days.length - 1) x.date = `2026-09-${String(10 + i).padStart(2, '0')}` }) })
    const pad = { paddingLeft: innerWidth < 1024 ? 16 : innerWidth < 1280 ? 28 : 40, paddingRight: innerWidth < 1024 ? 16 : innerWidth < 1280 ? 28 : 40, paddingTop: 24, paddingBottom: 24 }, small = innerWidth < 1024
    const list = [['47, as published', base], ['26, Contracting', at(26, 21, 31, '2026-09-22')], ['0', at(0, 0, 6, '2026-09-22', 40)], ['100', at(100, 94, 100, '2026-09-22', 92.5)]]
    return [
      ...list.flatMap(([says, data]) => [{ says: `Reading ${says}`, class: 'pl-root', style: pad, of: h(P.Reading, { data, compact: small }) }, { says: `CitationBand ${says}`, class: 'pl-root', style: { ...pad, paddingTop: 0, paddingBottom: 0 }, of: h(P.CitationBand, { data }) }]),
      { says: 'SevenDays', class: 'pl-root', style: pad, of: h(P.SevenDays, { data: list[3][1], mobile: small }) },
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
