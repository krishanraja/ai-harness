// Pulse's own pages. Each one is a sheet of the site's chart paper at the site's own size: 40 at each side, a 384 pixel
// column for names, 24, then one printed scale from 0 to 100. Whatever a page is about stands on that scale at its real value.
import { readFileSync } from 'node:fs'

const read = (n) => JSON.parse(readFileSync(new URL(`./files/pulse/${n}`, import.meta.url), 'utf8'))
const TODAY = read('reading-2026-12-27.json'), TRACE = read('trace-2026-10-26-to-2026-12-27.json').days
const D = TODAY.data, NOW = D.today, DAY = '27 December 2026', VOTES = D.days.at(-1).votes
// The site never lets a date break across two lines.
const PLAIN = TODAY.citation.replace(/ https:.*$/, ''), CITE = PLAIN.replace(DAY, DAY.replace(/ /g, '\u00a0')), LINK = TODAY.citation.slice(PLAIN.length + 1)
// The site's own sentence under its chart. Without it the three weighted scores do not come to the reading.
const LINKED = `The fixed adjustment of ${D.receipt.link} points links this series to the method used before 26 October 2026.`
const INPUT = { adzuna: 'Adzuna US jobs', serpapi_jobs: 'Google Jobs via DataForSEO', sec_edgar: 'SEC Form D technology filings', serpapi_linkedin: 'LinkedIn profile estimate · 14-day median', census_bfs_pbs: 'Census professional services applications', bls_incorporated: 'BLS incorporated self-employment', newsapi: 'NewsAPI articles', trial_hn_wide: 'Hacker News stories and comments', trial_wikipedia: 'Wikipedia pageviews', trial_trends: 'Google Trends via DataForSEO' }
const PILLARS = [['Hiring activity', 'Demand pillar', 'demand'], ['Executive availability', 'Availability pillar', 'supply'], ['Market interest', 'Interest pillar', 'culture']].map(([name, sub, key]) => ({ name, sub, weight: Math.round(D.weights[key] * 100), score: NOW[key].score, votes: VOTES.filter((v) => v.pillar === key) }))
const ZONES = [['Contracting', 0, 30], ['Cooling', 30, 45], ['Stable', 45, 60], ['Growing', 60, 75], ['Surging', 75, 100]], EDGES = [30, 45, 60, 75]
const SHAPE = { Surging: 'M6 0l6 5.5H0zM6 6l6 6H0z', Growing: 'M6 0l6 12H0z', Stable: 'M0 0h12v12H0z', Cooling: 'M0 0h12L6 12z', Contracting: 'M0 0h12L6 5.5zM0 6h12l-6 6z' }

const page = { width: 1600, height: 1000 }, L = 40, X = 448, SW = 1112, MARK_AT = [448, 576, 708, 846, 984, 1136, 1328], to = (v) => X + (v * SW) / 100
const css = (k) => `
.page{background:var(--paper);color:var(--ink);font:400 16px/1.5 var(--font-text);letter-spacing:-.128px;word-spacing:-.64px;font-variant-numeric:lining-nums tabular-nums}
.p{position:absolute}.b,b,strong{font-weight:700}.q{color:var(--ink-soft)}.n{font-size:15px;line-height:1.4}.r{text-align:right}.c{text-align:center}
.h2{font-weight:700;font-size:26px;line-height:1.1;letter-spacing:-.025em;word-spacing:0}.h3{font-weight:700;font-size:17px;line-height:1.25}
h1{word-spacing:-.08em}ul{list-style:none}.list li{padding:9px 0;border-top:1px solid var(--rule)}.list li:first-child{border-top:0;padding-top:0}p{text-wrap:pretty}li,.n,.lead,li span{text-wrap:balance}

.tight li{padding:5px 0}.k{border-top:2px solid var(--ink)}.t{border-top:1px solid var(--rule)}
.btn{display:inline-flex;align-items:center;justify-content:center;height:48px;padding:0 22px;border:2px solid var(--ink);background:var(--ink);color:var(--paper);font-weight:700}.btn.o{background:var(--paper);color:var(--ink)}.btn.v{background:var(--paper);color:var(--ink);border-color:var(--paper)}
.lk{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px}
.sh{display:inline-block;vertical-align:.04em;fill:currentColor}.ink{background:var(--ink);color:var(--paper)}
code,pre{font:inherit}`

const at = (x, y, w, body, s = '', cls = '') => `<div class="p ${cls}" style="left:${x}px;top:${y}px;${w ? `width:${w}px;` : ''}${s}">${body}</div>`
const rect = (x, y, w, h, fill) => `<div class="p" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${fill}"></div>`
const shape = (z, s) => `<svg class="sh" width="${s}" height="${s}" viewBox="0 0 12 12" aria-hidden="true"><path d="${SHAPE[z]}"/></svg>`
const head = (title, say, w = 640) => `${at(L, 32, 1000, `<h1 class="page-title">${title}</h1>`, 'margin-left:-3px')}${say ? at(X, 112, w, say, '', 'lead') : ''}`
/** The numbered rule. The same marks, in the same places, as the site's. */
const ruler = (y, { names = false, now, x = X, w = SW, nums = true } = {}) => {
  const p = (v) => (v * w) / 100, h = 40 + (names ? 34 : 0)
  return `<div class="p" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-bottom:2px solid var(--ink)">
  ${names ? ZONES.map(([z, a, b], i) => `<div class="p c${z === now ? ' b' : ' q'}" style="left:${p(a)}px;width:${p(b - a)}px;top:0;height:34px;line-height:34px;white-space:nowrap;${i % 2 ? 'background:var(--tone)' : ''}">${z === now ? `${shape(z, 9)} ` : ''}${z}</div>`).join('') : ''}
  ${nums ? Array.from({ length: 11 }, (_, i) => i * 10).map((v) => `<span class="p" style="top:${names ? 34 : 0}px;font-size:15px;line-height:24px;${v === 100 ? 'right:0' : `left:${p(v)}px${v ? ';transform:translateX(-50%)' : ''}`}">${v}</span>`).join('') : ''}
  <svg class="p" style="left:0;bottom:0;overflow:visible" width="${w}" height="14">${Array.from({ length: 21 }, (_, i) => i * 5).map((v) => `<line x1="${p(v)}" x2="${p(v)}" y1="${EDGES.includes(v) ? 0 : v % 10 ? 9 : 4}" y2="14" stroke="${k0.ink}" stroke-width="${EDGES.includes(v) ? 2 : 1}"/>`).join('')}</svg></div>`
}
const k0 = { ink: '#000', red: '#f00' }
/** The printed sheet under a rule: the two tones, the band and the grid. */
const sheet = (y, h, { grid = 'fives', band, needle, x = X, w = SW } = {}) => {
  const p = (v) => (v * w) / 100, lines = grid === 'none' ? [] : grid === 'edges' ? EDGES : Array.from({ length: 21 }, (_, i) => i * 5).filter((v) => grid === 'fives' || v % 10 === 0 || EDGES.includes(v))
  return `<div class="p" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="p" style="left:${p(30)}px;width:${p(15)}px;top:0;bottom:0;background:var(--tone)"></div><div class="p" style="left:${p(60)}px;width:${p(15)}px;top:0;bottom:0;background:var(--tone)"></div>${band ? `<div class="p" style="left:${p(band[0])}px;width:${p(band[1] - band[0])}px;top:0;bottom:0;background:var(--band)"></div>` : ''}<svg class="p" style="left:0;top:0;overflow:visible" width="${w}" height="${h}">${lines.map((v) => `<line x1="${p(v)}" x2="${p(v)}" y1="0" y2="${h}" stroke="${k0.red}" stroke-opacity="${EDGES.includes(v) ? 0.75 : v % 10 ? 0.16 : 0.34}"/>`).join('')}${needle === undefined ? '' : `<line x1="${p(needle)}" x2="${p(needle)}" y1="0" y2="${h}" stroke="${k0.ink}" stroke-width="2"/>`}</svg></div>`
}
/** Marks, in the page's own pixels: a tick is a vote, a dot a value, a diamond a pillar, a bar the band. */
const marks = (list) => `<svg class="p" style="left:0;top:0;overflow:visible" width="1600" height="1000">${list.map(([kind, x, y, o = {}]) => {
  const i = k0.ink, f = o.hollow ? k0.paper : i
  if (kind === 'dot') return `<circle cx="${x}" cy="${y}" r="${o.r ?? (o.large ? 8 : 6)}" fill="${f}"${o.hollow ? ` stroke="${i}" stroke-width="3"` : ''}${o.halo ? ` stroke="${k0.paper}" stroke-width="3" paint-order="stroke"` : ''}/>`
  if (kind === 'diamond') return `<path d="M${x} ${y - 10}l10 10-10 10-10-10z" fill="${i}"/>`
  if (kind === 'tick') return o.carried ? `<rect x="${x - 2.25}" y="${y - 5.25}" width="4.5" height="10.5" fill="${k0.paper}" stroke="${k0.soft}" stroke-width="1.5"/>` : o.hollow ? `<rect x="${x - 3.5}" y="${y - 12}" width="7" height="24" fill="${f}" stroke="${i}" stroke-width="2"/>` : o.small ? `<rect x="${x - 1}" y="${y - 6}" width="2" height="12" fill="${k0.soft}"/>` : `<rect x="${x - 2}" y="${y - 13}" width="4" height="26" fill="${i}"/>`
  if (kind === 'full') return `<rect x="${x - 1}" y="${y - 26}" width="2" height="52" fill="${i}"/>`
  if (kind === 'line') return `<rect x="${x - 1.5}" y="${y - 12}" width="3" height="24" fill="${i}"/>`
  if (kind === 'bar') return `<rect x="${x}" y="${y - (o.h ?? 4) / 2}" width="${o.w}" height="${o.h ?? 4}" fill="${i}"/>`
  if (kind === 'needle') return `<path d="M${x - 11} ${y}h22l-11 15z" fill="${i}"/>`
  return ''
}).join('')}</svg>`
/** The reading as the site draws it at this width: the number under its own value, the band, and the day's votes. */
const reading = (y, { votes = true } = {}) => { const { low, high } = NOW.range, v = NOW.overall
  return `${ruler(y, { names: true, now: 'Stable' })}${sheet(y + 76, votes ? 342 : 286, { grid: 'edges', band: [low, high] })}${marks([['needle', to(v), y + 76]])}
  <div class="p b" style="left:${to(v) - 300}px;width:600px;top:${y + 100}px;text-align:center;font-size:276px;line-height:.8;letter-spacing:-.055em;text-indent:-.055em;white-space:nowrap">${v}</div>
  ${marks([['bar', to(low), y + 338, { w: to(high) - to(low), h: 12 }], ['bar', to(v) - 1.5, y + 338, { w: 3, h: 34 }]])}
  ${at(to(low) - 60, y + 325, 50, low, 'font-size:17px', 'b r')}${at(to(high) + 10, y + 325, 50, high, 'font-size:17px', 'b')}
  ${votes ? `<div class="p t" style="left:${L}px;width:1520px;top:${y + 362}px"></div>${marks(VOTES.map((x) => ['tick', to(x.value), y + 390]))}` : ''}` }
const facts = (y) => `${at(L, y, 384, `${shape('Stable', 31)}<span style="margin-left:17px">Stable</span>`, 'white-space:nowrap', 'level')}${at(L, y + 70, 384, `<span class="lk">Band ${NOW.range.low} to ${NOW.range.high}</span><br><b>-3.0</b> / 30 days<br><b>100%</b> data coverage<br><span class="q">As of ${D.asOf}</span>`, 'font-size:18px;line-height:33px')}`

// The book.
const book = {
  cover: (k) => { set(k); const top = 74, row = 13, H = TRACE.length * row
    const y = (i) => top + 8 + i * row + row / 2
    return `${ruler(20, { })}${sheet(62, 938, { grid: 'tens' })}
    ${TRACE.map(([, v, a, b], i) => rect(to(a), y(i) - row / 2, to(b) - to(a), row + 0.4, 'var(--band)')).join('')}
    ${marks(TRACE.map(([, v], i) => ['dot', to(v), y(i), i === TRACE.length - 1 ? { r: 8 } : { r: 4 }]))}
    ${at(L, 24, 384, k.mark('with-fractionl', 'on-light', 'style="width:238px"'))}
    
    ${at(L, 112, 384, '<h1 class="index-title" style="font-size:88px">Brand<br>book</h1>', 'margin-left:-4px')}
    ${at(L, 318, 356, k.esc(k.is), '', 'lead')}
    ${at(L, 548, 356, '<b>The chart is real.</b> It holds every reading Pulse published from 26 October 2026, when the method in use began, to 27 December 2026. Each row is a day, each dot is that day’s reading, and the red behind it is its band.', '', 'n q')}
    ${at(L, y(0) - 10, 384, '26 October, 46', '', 'n q r')}${at(L, y(TRACE.length - 1) - 10, 384, '27 December, 47', '', 'n b r')}
    ${at(L, 836, 300, `Made ${dayOf(k.date)}<br>pulse.fractionl.ai`, '', 'n')}` },
  logo: (k) => { set(k)
    const logo = k.marks.find((m) => m.thing === 'logo'), full = k.marks.find((m) => m.thing === 'with-fractionl'), band = k.marks.find((m) => m.thing === 'mark'), word = k.marks.find((m) => m.thing === 'fractionl-wordmark')
    const tidy = (t) => k.esc(t).replace(/`([^`]+)`/g, '<b>$1</b>'), said = (m) => `<p class="h3">${m.title}</p><p class="n" style="margin-top:6px">${tidy(m.clearSpace.text)}</p><p class="n" style="margin-top:6px">${tidy(m.smallest.text)}</p>`
    const small = k.marks.find((m) => m.thing === 'by-fractionl')
    return [`${head('The logo is a reading')}
      ${at(X + 382, 46, 730, k.esc(k.words.logo[0]), '', 'lead')}
      ${at(L, 150, 1520, '', '', 'k')}${at(X, 151, SW, k.mark('logo', 'on-light', 'style="width:840px"'), 'height:329px;display:grid;place-items:center')}
      <div class="p ink" style="left:0;top:480px;width:1600px;height:160px"></div>${at(X, 480, SW, k.mark('logo', 'on-dark', 'style="width:400px"'), 'height:160px;display:grid;place-items:center')}
      ${at(L, 522, 330, '<b>On ink</b><br>Only for the field behind a citation. This version is proposed.', 'background:var(--ink);color:var(--paper)', 'n')}
      ${at(L, 170, 350, said(logo))}
      ${at(L, 664, 350, said(full))}${at(X, 668, 520, k.mark('with-fractionl', 'on-light', 'style="width:440px"'))}
      ${at(L, 826, X + 520 - L, '', '', 't')}${at(L, 842, 350, said(small))}${at(X, 848, 520, k.mark('by-fractionl', 'on-light', 'style="width:440px"'))}
      ${at(X, 756, 500, 'At the top of a page, as the site does.', '', 'n q')}${at(X, 920, 500, 'On a card or a slide that people see away from the site, as the live share card does.', '', 'n q')}
      ${at(X + 600, 664, 512, `<ul class="list n">${k.words.logo.slice(2, 6).map((w) => `<li>${k.esc(w)}</li>`).join('')}</ul>`)}`,
    `${head('Small sizes', 'This scale counts pixels. Each mark stands at its own least width.', 760)}
      ${ruler(200)}${sheet(242, 268, { grid: 'tens' })}
      ${[['icons/', 16, 'icon', 'Icon files, for a browser tab'], ['mark', 23, 'mark', 'The band mark'], ['logo', 80, 'logo', 'The logo']].map(([, px, thing, say], i) => { const y = 276 + i * 84, img = thing === 'icon' ? `<img src="${k.icons.find((x) => x.name === 'favicon.svg').url}" alt="The icon in a browser tab" style="width:16px">` : k.mark(thing, 'on-light', `style="width:${px}px"`)
        return `${at(L, y - 12, 384, `<span class="b">${say}</span>`, 'display:flex;justify-content:space-between')}${at(L, y - 12, 384, `${px}px`, '', 'b r')}${marks([['bar', X, y, { w: to(px) - X, h: 12 }]])}${at(to(px) + 24, y, 200, img, 'transform:translateY(-50%)')}` }).join('')}
      ${at(L, 536, 1520, '', '', 'k')}${at(L, 552, 384, '<p class="h2">Clear space</p>')}
      ${at(X, 560, 520, `<div style="display:inline-block;padding:47px;line-height:0;outline:1px dashed var(--ink)">${k.mark('logo', 'on-light', 'style="width:392px"')}</div>`)}
      ${at(X + 560, 552, 552, `<p>${k.esc(k.recipe.smallest.text)}</p><p class="q" style="margin-top:10px">Every small sample on this page is at its true size on a screen.</p>`)}
      ${at(L, 772, 1520, '', '', 'k')}${at(L, 788, 384, said(band))}
      ${at(X, 796, 200, k.mark('mark', 'on-light', 'style="width:170px"'))}
      ${at(X + 262, 788, 380, said(word))}${at(X + 262, 940, 240, k.mark('fractionl-wordmark', 'on-light', 'style="width:174px"'))}
      ${at(X + 700, 788, 412, '<p class="h3">One ink, for print</p><p class="n" style="margin-top:6px">Each logo also comes in black and in white. Both are proposed.</p>')}
      ${at(X + 700, 888, 412, `${k.mark('logo', 'black', 'style="width:150px"')}`)}<div class="p" style="left:${X + 900}px;top:872px;width:212px;height:64px;background:#000"></div>${at(X + 931, 890, 150, k.mark('logo', 'white', 'style="width:150px"'))}`] },
  colours: (k) => { set(k)
    const paper = lum(k.hex('paper')), lit = k.colours.map((c) => ({ ...c, t: c.themes[0], L: light(c.themes[0].hex, k.hex('paper')) })).sort((a, b) => b.L - a.L), h = 62
    return [`${head('Colours, by how light they are')}
      ${at(X + 560, 40, 552, 'Each bar is as long as its colour is light. Black would be 0 and white 100. The see-through colours are shown on paper.', '', 'n q')}
      ${ruler(130)}${sheet(172, lit.length * h, { grid: 'tens' })}
      ${lit.map((c, i) => { const y = 172 + i * h, x = to(c.L), inside = c.L > 58
        return `${i ? `<div class="p t" style="left:${L}px;width:384px;top:${y}px"></div>` : ''}${at(L, y + 9, 384, `<b style="font-size:17px">${c.name}</b><br><span class="n">${c.t.hex}</span>`, 'line-height:22px')}${at(L + 160, y + 9, 224, `<span class="b">${Math.round(c.L)}</span><br><span class="n q">${c.t.rgb}${c.t.hex.length > 7 ? ` at ${Math.round((parseInt(c.t.hex.slice(7), 16) / 255) * 100)}%` : ''}</span>`, 'line-height:22px', 'r')}
        ${rect(X, y + 4, x - X, h - 8, 'var(--paper)')}${rect(X, y + 4, x - X, h - 8, c.t.hex)}${rect(x - 1.5, y + 1, 3, h - 2, 'var(--ink)')}
        ${inside ? at(X + 16, y + 4, Math.min(x - X - 40, 760), k.esc(c.usage), `height:${h - 8}px;display:flex;align-items:center`, 'n') : at(x + 14, y + 6, 1560 - x - 14, `<span style="background:var(--paper);padding:2px 6px 2px 0;box-decoration-break:clone;-webkit-box-decoration-break:clone">${k.esc(c.usage)}</span>`, `height:${h - 12}px;display:flex;align-items:center`, 'n')}` }).join('')}
      ${at(L, 172 + lit.length * h, 1520, '', '', 'k')}
      ${at(L, 172 + lit.length * h + 14, 1520, 'Copy these from <b>colours/palette.txt</b> in the kit. The small figures are red, green and blue. A colour with a percentage is see-through.', '', 'n q')}`,
    `${head('What goes on what')}
      ${at(X + 382, 48, 730, `${k.esc(k.uses.rule.text)}`, '', 'lead')}
      ${at(L, 170, 1520, '', '', 'k')}
      ${pair(k, 184, 0, 'A page')}${at(X, 186, 520, `<span class="level">${shape('Stable', 31)}<span style="margin-left:17px">Stable</span></span>`)}${at(X, 262, 520, '<span class="q">A note or a date is quiet ink.</span>')}${at(X + 560, 196, 240, '<span class="btn">Copy citation</span>')}${at(X + 560, 262, 552, '<span class="lk">A link is underlined</span>')}
      ${at(X + 820, 196, 292, '<span style="color:var(--red)">An error is red, in words.</span>')}
      <div class="p ink" style="left:0;top:330px;width:1600px;height:190px"></div>
      ${pair(k, 352, 1, 'The citation, a field of ink')}${at(X, 356, 720, `${k.esc(CITE)}<br><span class="lk">${LINK}</span>`, 'background:var(--ink);color:var(--paper)', 'citation')}${at(X + 880, 396, 232, '<span class="btn v" style="outline:3px solid var(--paper);outline-offset:3px;margin-right:6px">Copy citation</span>', '', 'r')}
      ${pair(k, 548, 2, 'A box where people type')}
      ${at(X, 556, 520, '<div style="display:flex"><span style="flex:1;height:52px;border:2px solid var(--ink);border-right:0;background:var(--field);display:flex;align-items:center;padding:0 14px;font-size:17px">Should I raise my rates?</span><span class="btn" style="height:52px;width:56px;padding:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span></div>')}
      ${at(X + 560, 556, 552, 'The edge is the 2 pixel ink line. The hint inside an empty box is quiet ink.', '', 'n')}
      ${at(L, 668, 1520, '', '', 't')}${pair(k, 686, 3, 'Cooling and Growing on the scale')}${ruler(676, { names: true, nums: false })}${sheet(752, 68, { grid: 'edges' })}
      ${at(L, 836, 1520, '', '', 'k')}${at(L, 850, 384, '<p class="h2">The seven jobs</p>')}
      ${at(X, 850, SW, `<div style="display:grid;grid-template-columns:repeat(7,1fr);column-gap:16px">${Object.entries(k.jobs).map(([j, n]) => `<div><div style="height:34px;background:${k.hex(n)};border:1px solid var(--ink)"></div><p class="n b" style="margin-top:6px">${j[0].toUpperCase()}${j.slice(1)}</p><p class="n q">${n}</p></div>`).join('')}</div>`)}`] },
  type: (k) => { set(k); const s = (n) => k.styles.find((x) => x.name === n), at2 = (n) => k.phones.get(n)
    const row = (n, y, body, dy = 0) => { const x = s(n), ph = at2(n); return `${at(L, y, 1520, '', '', 't')}${at(L, y + 14, 384, `<b style="font-size:17px">${n}</b><br><span class="n">${k.whole(x.fontSize)} on ${x.lineHeight}, ${x.fontWeight === 700 ? 'bold' : 'regular'}</span><br><span class="n q">${ph ? `${k.whole(ph.fontSize)}${ph.lineHeight !== x.lineHeight ? ` on ${ph.lineHeight}` : ''} on a phone` : 'The same on a phone'}</span>`, 'line-height:21px')}${at(X, y + 14 + dy, SW, body)}` }
    const all = k.styles.filter((x) => !x.name.endsWith('-phone')), px = (v) => parseFloat(k.whole(v)), dots = all.filter((x) => px(x.fontSize) <= 100)
    return [`${head('One typeface, B612')}
      ${at(X + 380, 48, 732, `${k.esc(k.words.type[0])} ${k.esc(k.words.type[1])}`, '', 'lead')}
      ${at(L, 140, 1520, '', '', 'k')}
      ${at(L, 154, 384, `<b style="font-size:17px">reading</b><br><span class="n">${k.whole(s('reading').fontSize)} on ${s('reading').lineHeight}, bold</span><br><span class="n q">${k.whole(at2('reading').fontSize)} on a phone</span>`, 'line-height:21px')}
      ${at(X - 8, 182, SW, '<span class="reading">012345</span>', 'white-space:nowrap;letter-spacing:0')}
      ${at(X - 3, 408, 1140, '<span style="font-size:40px;line-height:1.2;letter-spacing:-.02em">Contracting, Cooling, Stable, Growing, Surging</span>')}
      ${row('index-title', 480, '<span class="index-title" style="white-space:nowrap">Fractional Working Index</span>', 4)}
      ${row('page-title', 604, '<span class="page-title">Sources and methods</span>', 2)}
      ${row('level', 706, `<span class="level">${shape('Stable', 31)}<span style="margin-left:17px">Stable</span></span>`, 4)}
      ${row('section-large', 802, '<span class="section-large">Ask the Index</span>', 6)}
      ${at(L, 896, 1520, '', '', 'k')}${at(L, 910, 384, 'Samples are at true size.', '', 'n q')}
      ${at(X, 910, SW, 'Sizes are for a window 1440 pixels wide. The titles grow and shrink with the window. The phone size is for a phone 390 wide. In a window 800 pixels tall or less, such as a small laptop, the index page is smaller: <b>colours/palette.txt</b> has those sizes.', '', 'n q')}`,
    `${head('Smaller words')}
      ${at(X + 382, 48, 730, k.esc(k.words.type[4]), '', 'lead')}
      ${row('section', 140, '<span class="section">Weights for this reading</span>')}
      ${row('citation', 236, `<span class="citation" style="display:block;width:940px">${k.esc(CITE)}</span>`, -2)}
      ${row('lead', 332, '<span class="lead">A daily measure of hiring activity, executive availability and market interest.</span>', -2)}
      ${row('text', 428, '<span class="text">Postings cover advertised US roles. Referrals, agreed rates and signed contracts are outside this measure.</span>', -2)}
      ${row('note', 524, '<span class="note">Voting inputs</span>', -2)}
      ${at(L, 620, 1520, '', '', 'k')}
      ${at(L, 636, 384, '<p class="h2">Every named size on one scale</p><p class="n q" style="margin-top:10px">This scale counts pixels. A full dot is a size on a computer, a hollow dot the same size on a phone. The reading is off the scale at 276.</p>')}
      ${ruler(640)}${sheet(682, 110, { grid: 'tens' })}${marks([...dots.map((x) => ['dot', to(px(x.fontSize)), 712]), ...dots.map((x) => at2(x.name)).filter(Boolean).map((x) => ['dot', to(px(x.fontSize)), 762, { hollow: true }])])}
      ${at(L, 818, 1520, '', '', 'k')}${at(L, 834, 384, '<p class="h2">Two brackets</p>')}
      ${at(X, 822, 330, `<span class="b" style="font-size:76px;line-height:1.3;letter-spacing:-.03em">(42)</span>`)}
      ${at(X + 230, 834, 420, k.esc(k.words.type[2]), '', 'n')}${at(X + 680, 834, 432, k.esc(k.words.type[3]), '', 'n')}`] },
  shape: (k) => { set(k)
    const find = (n) => k.spacing.find((s) => s.name === n), px = (s) => parseFloat(s.value), rows = ['line-thin', 'line-thick', 'button-side', 'gap', 'row', 'page-side', 'tap', 'button'].map(find)
    return `${head('The page is the chart')}
      ${at(X + 380, 48, 732, 'This page is laid out like the site: the names on the left, the scale on the right.', '', 'lead')}
      <svg class="p" style="left:0;top:138px" width="1600" height="64"><g stroke="${k0.ink}" stroke-width="2" fill="none"><path d="M1 20v24M1 32h38M40 20v24M40 32h384M424 20v24M424 32h24M448 20v24M448 32h1112M1560 20v24M1561 32h38M1599 20v24"/></g></svg>
      ${at(L, 176, 384, `${find('names').value} for names, 330px under 1280`, '', 'b c')}${at(X, 176, SW, 'the scale takes the rest', '', 'b c')}${at(0, 182, 40, '40', '', 'n b c')}${at(1560, 182, 40, '40', '', 'n b c')}${at(424, 182, 24, '24', '', 'n b c')}
      ${ruler(222)}${sheet(264, rows.length * 44, { grid: 'tens' })}
      ${rows.map((s, i) => { const y = 264 + i * 44, ph = k.phones.get(s.name); return `${i ? `<div class="p t" style="left:${L}px;width:1520px;top:${y}px"></div>` : ''}${at(L, y + 10, 384, `<b>${s.name}</b>`)}${at(L, y + 10, 384, `${s.value}${ph ? `<span class="q">, ${ph} on a phone</span>` : ''}`, '', 'r')}${marks([['bar', X, y + 22, { w: to(px(s)) - X, h: 14 }], ...(ph ? [['dot', to(parseFloat(ph)), y + 22, { hollow: true }]] : [])])}${at(to(px(s)) + 16, y + 11, 1560 - to(px(s)) - 16, `<span style="background:var(--paper);padding:1px 6px;box-decoration-break:clone;-webkit-box-decoration-break:clone">${k.esc(s.usage)}</span>`, '', 'n')}` }).join('')}
      ${at(L, 264 + rows.length * 44, 1520, '', '', 'k')}
      ${at(L, 632, 384, `<p class="h2">Layout</p><p class="n q" style="margin-top:10px">The scale here counts pixels, so each bar is a real size, drawn eleven times larger. A hollow dot is the size on a phone. Two sizes run off it: <b>names</b>, 384px or 330px, and <b>page-width</b>, ${find('page-width').value}.</p>`)}
      ${at(X, 636, 530, `<ul class="list">${k.words.layout.slice(0, 3).map((w) => `<li>${k.esc(w)}</li>`).join('')}</ul>`)}
      ${at(X + 582, 636, 530, `<ul class="list">${k.words.layout.slice(3).map((w) => `<li>${k.esc(w)}</li>`).join('')}<li>Every corner is square.</li></ul>`)}` },
  pictures: (k) => { set(k)
    const note = (x, y, w, t, cls = '') => at(x, y, w, t, '', `n ${cls}`)
    let y = 252; const rows = []
    for (const p of PILLARS) { rows.push({ p, y, h: 58 }); y += 58; for (const v of p.votes) { rows.push({ v, y, h: 36 }); y += 36 } }
    return [`${head('The scale is the picture')}
      ${at(X + 500, 48, 612, `${k.esc(k.words.pictures[2]).replace('0 to 100', '0\u00a0to\u00a0100')} ${k.esc(k.words.pictures[0].split('. ')[1])}`, '', 'lead')}
      ${reading(164)}${facts(268)}
      ${at(L, 540, 384, '<b style="font-size:17px">10 of 10 voting inputs</b>')}
      ${at(L, 582, 1520, '', '', 'k')}
      ${at(L, 600, 384, `<p class="h2">How to read it</p><p class="n q" style="margin-top:10px">This is the reading Pulse published on ${DAY.replace(/ /g, '\u00a0')}, at the size the site draws it.</p>`)}
      ${at(X, 604, 340, `<p class="h3">The number</p><p style="margin-top:4px">${k.esc(k.words.pictures[3])} The small triangle marks the exact place.</p>`)}
      ${at(X + 386, 604, 340, '<p class="h3">The band</p><p style="margin-top:4px">It shows how much the reading depends on which inputs voted. The bar under the number runs from 42 to 51, and the red behind it covers the same width.</p>')}
      ${at(X + 772, 604, 340, '<p class="h3">The votes</p><p style="margin-top:4px">Each tick is one input, at its own value. Ten inputs voted that day.</p>')}
      ${at(L, 776, 1520, '', '', 'k')}
      ${at(L, 792, 384, `<p class="h2">Five levels</p><p class="n q" style="margin-top:10px">${k.esc(k.words.colour[1])}</p>`)}
      ${ZONES.map(([z, a, b], i) => at(X + i * 226, 796, 208, `${shape(z, 34)}<p class="h3" style="margin-top:12px">${z}</p><p>${a === 0 ? 'Under 30' : b === 100 ? '75 and over' : `${a} to ${b - 1}`}</p>`)).join('')}`,
    `${head('Every value, on one scale')}
      ${ruler(210)}${sheet(252, y - 252, { band: [NOW.range.low, NOW.range.high], needle: NOW.overall })}
      ${at(L, 214, 384, '<p class="h2">Weights for this reading</p>')}
      ${rows.map(({ p, v, y: t, h }, i) => (p ? `${at(L, t, 1520, '', '', i ? 'k' : '')}${at(L, t + 9, 190, `<b style="font-size:17px">${p.name}</b><br><span class="n q">${p.sub}</span>`, 'line-height:20px')}<div class="p" style="left:234px;top:${t + 24}px;width:72px;height:10px;border:1.5px solid var(--ink)"><div style="height:100%;width:${p.weight}%;background:var(--ink)"></div></div>${at(306, t + 17, 50, `${p.weight}%`, '', 'b r')}${at(364, t + 14, 60, p.score, 'font-size:20px', 'b r')}${marks([['diamond', to(p.score), t + 29]])}` : `${at(L, t, 1520, '', '', 't')}${at(L, t + 6, 320, INPUT[v.source], 'white-space:nowrap')}${at(364, t + 6, 60, v.value, '', 'b r')}${marks([['dot', to(v.value), t + h / 2]])}`)).join('')}
      ${at(L, y, 1520, '', '', 'k')}
      ${at(X + 540, 44, 572, 'In this reading, hiring activity counts for half, market interest for 30% and executive availability for 20%.', '', 'lead', )}
      ${at(X, y + 14, SW, LINKED)}
      ${at(L, y + 18, 384, `<p class="h2">What each mark is</p><p class="n q" style="margin-top:8px">The chart above is from ${DAY}.</p>`)}
      ${[['tick', 'A vote'], ['dot', 'A value'], ['diamond', 'A pillar'], ['bar', 'The band'], ['full', 'The reading'], ['line', 'The earlier week'], ['hollow', 'Carried over']].map(([m, w], i) => `${marks([m === 'hollow' ? ['dot', MARK_AT[i] + 10, y + 76, { hollow: true }] : m === 'bar' ? ['bar', MARK_AT[i] - 6, y + 76, { w: 34, h: 6 }] : [m, MARK_AT[i] + 10, y + 76]])}${at(MARK_AT[i] + 34, y + 64, 170, w, '', 'b')}`).join('')}
      ${at(X, y + 112, 530, `${k.esc(k.words.pictures[4])} ${k.esc(k.words.pictures[5])}`, '', 'n')}${at(X + 582, y + 112, 530, `${k.esc(k.words.pictures[7])} ${k.esc(k.words.pictures[1])}`, '', 'n')}`] },
  words: (k) => { set(k); return `${head('How Pulse speaks')}
      ${at(L, 150, 1520, '', '', 'k')}
      ${at(L, 168, 384, '<p class="h2">What it is</p>')}${at(X, 164, 1020, k.esc(k.is), 'font-size:26px;line-height:1.35;letter-spacing:-.02em;word-spacing:0')}
      ${at(L, 296, 1520, '', '', 'k')}
      ${at(L, 314, 384, '<p class="h2">Who it is for</p>')}${k.words.who.map((w, i) => at(X + i * 582, 316, 530, k.esc(w))).join('')}
      <div class="p ink" style="left:0;top:420px;width:1600px;height:184px"></div>
      ${at(L, 446, 350, `<p class="h2">One sentence, word for word</p><p class="n" style="margin-top:10px">The citation of ${DAY}.</p>`, 'background:var(--ink);color:var(--paper)')}
      ${at(X, 450, 900, `${k.esc(CITE)}<br><span class="lk">${LINK}</span>`, 'background:var(--ink);color:var(--paper)', 'citation')}
      ${at(L, 628, 384, '<p class="h2">Voice</p>')}
      ${at(X, 632, 530, `<ul class="list">${k.words.voice.slice(0, 4).map((w) => `<li>${k.esc(w)}</li>`).join('')}</ul>`)}
      ${at(X + 582, 632, 530, `<ul class="list">${k.words.voice.slice(4).map((w) => `<li>${k.esc(w)}</li>`).join('')}</ul>`)}` },
  pieces: (k) => { set(k)
    const badge = (card) => `<span style="display:inline-flex;align-items:center;gap:8px;border:2px solid var(--ink);padding:${card ? '12px 16px' : '6px 10px'};line-height:1.2;letter-spacing:0;word-spacing:0"><span class="b" style="font-size:${card ? 28 : 18}px;letter-spacing:-.03em">47</span>${shape('Stable', 10)}<span class="b" style="font-size:${card ? 16 : 14}px">Stable</span>${card ? '<span style="font-size:14px;margin-left:4px">Fractional Working Index</span>' : ''}<span class="q" style="font-size:14px;margin-left:6px">Pulse by Fractionl</span></span>`
    const line = (y, t, say, body) => `${at(L, y, 1520, '', '', y === 140 ? 'k' : 't')}${at(L, y + 18, 340, `<p class="h3">${t}</p><p class="n q" style="margin-top:4px">${say}</p>`)}${at(X, y + 18, SW, body)}`
    return `${head('Buttons, fields and rows')}
      ${line(140, 'Buttons', 'One main action on a page.', '<div style="display:flex;gap:28px;align-items:center"><span class="btn">Copy citation</span><span class="btn" style="background:var(--ink-lift);border-color:var(--ink-lift)">Pointed at</span><span class="btn" style="outline:3px solid var(--ink);outline-offset:3px">Keyboard ring</span><span class="btn o">Ask about my situation</span><span class="b lk" style="line-height:44px">View methodology</span></div>')}
      ${line(236, 'A field', 'The button closes it on the right.', '<div style="display:flex;width:480px"><span style="flex:1;height:52px;border:2px solid var(--ink);border-right:0;background:var(--field);display:flex;align-items:center;padding:0 14px;font-size:17px" class="q">What are you deciding?</span><span class="btn" style="height:52px;width:56px;padding:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span></div>')}
      ${at(L, 336, 1520, '', '', 't')}${at(L, 354, 384, '<p class="h3">Seven days</p>')}${at(L, 384, 210, 'A row for each day: its votes, its band and its reading. A hollow vote is carried over.', '', 'n q')}
      ${ruler(350)}${sheet(392, 7 * 34, { grid: 'tens' })}
      ${D.days.map((d, i) => { const y = 392 + i * 34, last = i === 6; return `${i ? `<div class="p t" style="left:${X}px;width:${SW}px;top:${y}px"></div>` : ''}${at(L + 254, y + 5, 80, `Dec ${Number(d.date.slice(8))}`, '', `${last ? 'b ' : ''}r`)}${at(L + 334, y + 5, 50, d.overall, '', 'b r')}${marks([...d.votes.map((v) => ['tick', to(v.value), y + 17, { small: true, carried: v.carried }]), ['bar', to(d.range.low), y + 17, { w: to(d.range.high) - to(d.range.low), h: last ? 8 : 4 }], ['dot', to(d.overall), y + 17, { large: last, halo: !last }]])}` }).join('')}
      ${at(L, 392 + 238, 1520, '', '', 'k')}
      ${at(L, 648, 340, '<p class="h3">The badge</p><p class="n q" style="margin-top:4px">For anyone else’s page. It updates by itself and takes the typeface of the page it is on. These two show the reading of 27 December 2026.</p>')}
      ${at(X, 644, 420, badge(false))}${at(X, 696, 560, badge(true))}
      ${at(X + 560, 648, 552, '<pre style="white-space:pre-wrap;font-size:15px;line-height:1.6;letter-spacing:0;word-spacing:0">&lt;script src="https://pulse.fractionl.ai/embed.js" async&gt;&lt;/script&gt;\n&lt;div data-fwi-badge&gt;&lt;/div&gt;</pre><pre class="n q" style="margin-top:8px">Write data-fwi-badge="card" for the larger one.</pre>')}
      ${at(L, 772, 1520, '', '', 'k')}
      ${at(L, 786, 384, '<p class="h2">Rules for the pieces</p>')}
      ${at(X, 788, 530, `<ul class="list n tight">${k.words.components.slice(0, 3).map((w) => `<li>${k.esc(w)}</li>`).join('')}</ul>`)}${at(X + 582, 788, 530, `<ul class="list n tight">${[...k.words.components.slice(3), ...k.words.motion].map((w) => `<li>${k.esc(w)}</li>`).join('')}</ul>`)}` },
  channel: (k) => { set(k); const c = (n) => k.channel.find((x) => x.name === n), pic = (n, x, y, w) => { const i = c(n), h = Math.round((w * i.height) / i.width); return `<img class="p" src="${i.url}" alt="${k.esc(i.where)}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;outline:1px solid var(--ink)">` }
    const cap = (n, t) => `<p class="h3">${t}</p><p class="n q" style="margin-top:4px">${c(n).status === 'live' ? 'Live today.' : 'Proposed.'} ${c(n).width} by ${c(n).height}.</p>`
    return `${head('Profiles and shared links', 'The share card is live. The other three are proposed, so wait for Krish’s yes before you use them.', 900)}
      ${at(L, 190, 1520, '', '', 'k')}
      ${at(L, 208, 384, cap('share-card-1200x630', 'The share card'))}${pic('share-card-1200x630', X, 212, 600)}
      ${at(X + 646, 208, 220, cap('profile-picture-1080', 'The profile picture'))}${pic('profile-picture-1080', X + 872, 212, 240)}
      ${at(X + 646, 356, 210, `<div style="display:flex;justify-content:space-between;align-items:end">${[96, 48, 32].map((s) => `<img src="${c('profile-picture-1080').url}" alt="The profile picture, ${s} pixels wide" style="width:${s}px;height:${s}px;border-radius:50%;outline:1px solid var(--ink)">`).join('')}</div>`)}
      ${at(X + 646, 472, 466, 'In a circle, at 96, 48 and 32 pixels.', '', 'n q')}
      ${at(L, 552, 1520, '', '', 'k')}
      ${at(L, 570, 384, cap('linkedin-company-banner-1512x256', 'LinkedIn company banner'))}${pic('linkedin-company-banner-1512x256', X, 574, 1112)}
      ${at(L, 786, 384, cap('x-header-1500x500', 'X header'))}${pic('x-header-1500x500', X, 786, 588)}
      ${at(X + 634, 782, 478, '<p>On a phone, and behind a profile picture, a network covers part of a banner. <b>Channel art/how-they-crop.jpg</b> shows what each one leaves.</p><p class="q" style="margin-top:10px">The words for each profile are in <b>Channel art</b>, in <b style="white-space:nowrap">bios-and-descriptions.txt</b>.</p>')}` },
  templates: (k) => { set(k); const T = (n) => k.templates.find((x) => x.name === n)
    const mini = (n, i, x, y, w) => { const { slides: deck } = T(n), s = w / deck.width, body = k.slidePages({ ...deck, slides: [deck.slides[i]] })[0].replace(/<section class="page" style="/, `<div style="position:absolute;left:0;top:0;width:${deck.width}px;height:${deck.height}px;transform-origin:0 0;transform:scale(${s});letter-spacing:0;word-spacing:0;`).replace(/<\/section>$/, '</div>'); return `<div class="p" style="left:${x}px;top:${y}px;width:${w}px;height:${Math.round(deck.height * s)}px;outline:1px solid var(--ink);overflow:hidden;contain:strict" data-over="1">${body}</div>` }
    const cap = (x, y, w, t, s) => at(x, y, w, `<p class="h3">${t}</p><p class="n q">${s}</p>`)
    return `${head('Templates to edit', 'Every word and mark in them can be changed. All of them are proposed. They hold the real reading of 27 December 2026: replace it with the reading of the day. The note under each slide lists every part to change.', 1080)}
      ${at(L, 214, 1520, '', '', 'k')}
      ${[['reading-card-1080x1350', L, 288, 'A reading', '1080 by 1350'], ['citation-card-1080x1080', L + 374, 360, 'A citation', '1080 by 1080'], ['statement-card-1080x1080', L + 820, 360, 'One sentence', '1080 by 1080'], ['one-pager', L + 1266, 254, 'One page', 'A4, upright']].map(([n, x, w, t, s]) => `${cap(x, 226, w, t, s)}${mini(n, 0, x, 284, w)}`).join('')}
      ${at(L, 672, 1520, '', '', 'k')}
      ${cap(L, 684, 800, 'A short deck', 'Five slides, 1600 by 900')}${[0, 1, 2, 3, 4].map((i) => mini('deck', i, L + i * 308, 742, 288)).join('')}
      ${at(L, 924, 1520, 'There are three more: the share card, the LinkedIn banner and the X header, with words you can change. Install the files in <b>fonts</b> before you open a template. They are made for PowerPoint, and so far tested only in LibreOffice.', '', 'n')}` },
  rules: (k) => { set(k); const big = (t) => `<span style="font-size:19px;line-height:1.4">${k.esc(t)}</span>`
    return `${head('Do, and never')}
      ${at(L, 150, 1520, '', '', 'k')}
      ${at(L, 176, 384, '<p class="section-large">Do</p>')}${at(X, 178, SW, `<ul class="list" style="columns:1">${k.words.do.map((w) => `<li style="padding:13px 0">${big(w)}</li>`).join('')}</ul>`)}
      ${at(L, 566, 1520, '', '', 'k')}
      ${at(L, 592, 384, '<p class="section-large">Never</p>')}${at(X, 594, SW, `<ul class="list">${k.words.never.map((w) => `<li style="padding:13px 0">${big(w.replace(/`/g, ''))}</li>`).join('')}</ul>`)}` },
}
const pair = (k, y, i, t) => { const j = k.uses.jobs[i], dark = j.ground === 'ink', one = (what, v) => v && `${what} ${v.text ? v.text.replace(/`([^`]+)`/g, '<b>$1</b>') : `<b>${v}</b>`}`
  return at(L, y, 384, `<p class="h3">${t}</p><p class="n" style="margin-top:4px;${dark ? '' : 'color:var(--ink-soft)'}">${[one('Ground', j.ground), one('Words', j.words), one('Button', j.action), one('Its words', j.actionWords), one('Ring', j.ring), one('Thick line', j.rule), one('Thin line', j.thin)].filter(Boolean).join(', ').replace(/, (\w)/g, (_, c) => `, ${c.toLowerCase()}`)}</p>`, dark ? 'background:var(--ink);color:var(--paper)' : '') }
const dayOf = (d) => `${Number(d.slice(8))} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`
const parts = (h) => [1, 3, 5, 7].map((i) => parseInt(h.slice(i, i + 2) || 'ff', 16))
const lum = ([r, g, b]) => { const f = (v) => { const n = v / 255; return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
/** How light a colour is to the eye, from 0 to 100 (CIE L*). A see-through colour is measured on paper. */
const light = (h, under) => { const c = parts(h), u = parts(under), a = c[3] / 255, y = lum([0, 1, 2].map((i) => c[i] * a + u[i] * (1 - a))); return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y }
const set = (k) => Object.assign(k0, { ink: k.hex('ink'), red: k.hex('red'), paper: k.hex('paper'), soft: k.hex('ink-soft') })

// The templates. Boxes that PowerPoint can edit, in the solid colours the site's own share card uses.
const fill = (x, y, w, h, c, o = {}) => ({ x, y, w, h, fill: c, ...o })
const text = (k, x, y, w, h, t, size, o = {}) => ({ x, y, w, h, text: t, size, colour: k.hex(o.on ?? 'ink'), face: k.face('B612', o.bold ? 700 : 400), line: 1.2, letters: o.bold ? -0.03 : -0.01, ...o, on: o.ground })
const TRI = (w, h) => [[0, 0], [w, 0], [w / 2, h]]
const bandMark = (k, x, y, h, on = 'ink') => { const u = h / 12, c = k.hex(on), g = { group: 'Band mark' }; return [fill(x, y + 4.5 * u, 34 * u, 3 * u, c, g), fill(x, y, 3 * u, 12 * u, c, g), fill(x + 31 * u, y, 3 * u, 12 * u, c, g), fill(x + 13 * u, y, 12 * u, 12 * u, c, { ...g, round: true })] }
// Pulse by Fractionl, in the live share card's own proportions: words of 28, a mark 42.5 wide and 15 tall on the middle of the line, and 12 and a hair between them.
const name = (k, x, y, size, on = 'ink', w = 700) => [...bandMark(k, x, y + size * (0.5 - 7.5 / 28), (size * 15) / 28, on), text(k, x + (size * 55.25) / 28, y - size * 0.1, w, size * 1.2, 'Pulse by Fractionl', size, { bold: true, on, letters: -0.022 })]
/** The scale as shapes: names, tones, grid and the two rules. The band lies under the grid as one piece of its own, so that it can be moved. */
const plot = (k, x, y, w, h, { size = 26, now, names = true, foot = true, band, nums, line = 4 } = {}) => { const p = (v) => x + (v * w) / 100, g = { group: 'The scale' }
  return [...[30, 60].map((v) => fill(p(v), y, w * 0.15, h, k.hex('tone'), g)), ...(band ? [fill(p(band[0]), y, p(band[1]) - p(band[0]), h, k.hex('band-flat'), { name: 'The band' })] : []), ...EDGES.map((v) => fill(p(v) - 1, y, 2, h, k.hex('grid-flat'), g)), fill(x, y, w, line, k.hex('ink'), g), ...(foot ? [fill(x, y + h, w, line, k.hex('ink'), g)] : []),
    ...(nums ? [['0', x, 'left'], ['100', x + w - 80, 'right']].map(([t, tx, align]) => text(k, tx, y - size * 1.6, 80, size * 1.3, t, size, { align, on: 'ink-soft', group: 'Level names', letters: -0.01 })) : []),
    ...(names ? ZONES.map(([z, a, b]) => text(k, p(a) - 20, y - size * 1.6, (w * (b - a)) / 100 + 40, size * 1.3, z, size, { align: 'center', bold: z === now, on: z === now ? 'ink' : 'ink-soft', group: 'Level names', letters: -0.01 })) : [])] }
/** The number at its own value, with its band. "size" is the size of the number. Its line is as tall as the font's own, 1.215, so a slide and its preview put it at the same height. */
const figure = (k, x, y, w, h, { size, value = NOW.overall, low = NOW.range.low, high = NOW.range.high, label = 30 }) => { const p = (v) => x + (v * w) / 100, g = { group: 'The reading' }, bar = Math.round(size * 0.045), by = y + h - bar * 2.4, half = size * 0.47
  const centre = Math.min(x + w - half, Math.max(x + half, p(value))), tri = size * 0.07
  return [fill(p(value) - tri / 2, y + 4, tri, tri * 0.68, k.hex('ink'), { ...g, name: 'Triangle', points: TRI(tri, tri * 0.68) }),
    text(k, centre - size, y - size * 0.1215, size * 2, size * 1.215, String(value), size, { bold: true, align: 'center', line: 1.215, letters: -0.055, ...g, name: 'Number' }),
    fill(p(low), by, p(high) - p(low), bar, k.hex('ink'), { ...g, name: 'Bar' }), fill(p(value) - bar * 0.13, by - bar * 0.9, bar * 0.26, bar * 2.8, k.hex('ink'), { ...g, name: 'Mark on the bar' }),
    text(k, p(low) - label * 3 - 14, by + bar / 2 - label * 0.65, label * 3, label * 1.3, String(low), label, { bold: true, align: 'right', ...g, name: 'Lower limit' }), text(k, p(high) + 14, by + bar / 2 - label * 0.65, label * 3, label * 1.3, String(high), label, { bold: true, ...g, name: 'Upper limit' })] }
const ticks = (k, x, y, w, tall, thick) => VOTES.map((v) => fill(x + (v.value * w) / 100 - thick / 2, y, thick, tall, k.hex('ink'), { group: 'The voting inputs' }))
/** The five shapes of a level, as the site draws them, as points of a box of 100. */
const LEVELS = { Contracting: [[0, 0], [100, 0], [50, 46], [0, 0], [0, 54], [100, 54], [50, 100], [0, 54]], Cooling: [[0, 0], [100, 0], [50, 100]], Stable: null, Growing: [[50, 0], [100, 100], [0, 100]], Surging: [[50, 0], [100, 46], [0, 46], [50, 0], [50, 54], [100, 100], [0, 100], [50, 54]] }
/** The same five standing beside the slide, ready to be moved onto it. They are never printed or saved in a picture. */
const beside = (k, W, y, size) => Object.entries(LEVELS).flatMap(([z, pts], i) => [fill(W + size, y + i * size * 1.7, size, size, k.hex('ink'), { aside: true, name: `Shape for ${z}`, ...(pts ? { points: pts.map(([a, b]) => [(a * size) / 100, (b * size) / 100]) } : {}) }), text(k, W + size * 2.5, y + i * size * 1.7, size * 7, size, z, size * 0.7, { aside: true, anchor: 'middle' })])
const cm = (px) => (px * 2.54 / 96).toFixed(2)
/** Everything on a slide that belongs to one day. A reading is true only as a set, so the list is complete, and it says where on the site each part is. */
const swap = (x, w, { level = true, says, ticks = true } = {}) => [`This is the real reading Pulse published on ${DAY}. For another day, open pulse.fractionl.ai and change every part, because a reading is true only as a set.`,
  '1. The date.', '2. The number, the triangle above it and the thin mark on the bar. All three stand at the reading’s own place on the scale.', '3. The band: the tinted strip, the bar at its foot, and the two limits at the ends of the bar.',
  level ? '4. The level: its word, the shape beside the word, and the name in bold above the scale. The five shapes are beside the slide, to the right.' : '4. The level: the name in bold above the scale.', `5. The line ${says}.`,
  ...(ticks ? ['6. The ten ticks under the scale, one for each voting input. The site prints the value of each one beside its name, under “Weights for this reading”. If you do not move the ticks, delete them.'] : []),
  `To find a place: the scale starts ${cm(x)} cm from the left edge, and one point on it is ${cm(w / 100)} cm wide. Near either end, keep the whole number inside the scale, as the site does, and leave the triangle at the true place. If a limit would then stand outside the scale, delete it, because the line that names the band says it too.`].join('\n')
const PASTE = 'Type over the date, the figures and the level where they stand. If you paste the whole sentence instead, set its round brackets in Overpass, because B612 draws them square, and break the lines where they were.'

const BAND = [NOW.range.low, NOW.range.high]
const slides = {
  'reading-card-1080x1350': (k) => { const x = 60, w = 960, y = 420, h = 560
    return { width: 1080, height: 1350, slides: [{ ground: k.hex('paper'), notes: swap(x, w, { says: '“10 of 10 voting inputs”, and the line “Band 42 to 51”' }), boxes: [...name(k, x, 62, 40), text(k, 620, 58, 400, 52, DAY, 32, { on: 'ink-soft', align: 'right', still: true }), text(k, x - 4, 150, 980, 190, 'Fractional\nWorking Index', 96, { bold: true, line: 0.96, letters: -0.042 }),
      ...plot(k, x, y, w, h, { size: 28, now: 'Stable', band: BAND, nums: true }), ...figure(k, x, y, w, h, { size: 516, label: 36 }), ...ticks(k, x, 1016, w, 44, 7), text(k, x, 1072, 960, 40, '10 of 10 voting inputs', 28, { on: 'ink-soft', still: true }),
      fill(x, 1160, 48, 48, k.hex('ink'), { group: 'The level', name: 'Shape' }), text(k, x + 68, 1143, 500, 84, 'Stable', 72, { bold: true, line: 1.1, letters: -0.04, group: 'The level', name: 'Level' }), text(k, 640, 1146, 380, 40, 'Band 42 to 51', 30, { align: 'right', still: true }), text(k, 640, 1188, 380, 40, 'US fractional leadership', 30, { align: 'right' }),
      text(k, x, 1272, 960, 46, 'pulse.fractionl.ai', 34, { bold: true }), ...beside(k, 1080, 700, 48)] }] } },
  'citation-card-1080x1080': (k) => ({ width: 1080, height: 1080, slides: [{ ground: k.hex('ink'), notes: `This is the real citation Pulse published on ${DAY}. For another day, press Copy citation on the site and use that sentence word for word, with its own date, figures, level and address. ${PASTE}`, boxes: [...name(k, 60, 66, 40, 'paper'),
    text(k, 60, 220, 960, 560, PLAIN.replace('Fractionl. ', 'Fractionl.\n').replace(', as of', ',\nas of').replace('2026. ', '2026.\n'), 64, { on: 'paper', line: 1.28, letters: -0.03 }), fill(60, 850, 960, 3, k.hex('paper')), text(k, 60, 884, 960, 100, `${LINK.replace('/?', '/\n?')}`, 38, { on: 'paper', line: 1.3, bold: true })] }] }),
  'statement-card-1080x1080': (k) => ({ width: 1080, height: 1080, slides: [{ ground: k.hex('paper'), notes: 'Change the sentence. Keep it to one, and keep it true of the site today. The words here are from the front page of Pulse.', boxes: [...name(k, 60, 66, 40), text(k, 56, 210, 980, 500, 'This index\ncannot tell\nyou what\nto charge.', 142, { bold: true, line: 0.96, letters: -0.045 }), ...plot(k, 60, 860, 960, 74, { size: 26 }), text(k, 60, 972, 960, 46, 'pulse.fractionl.ai', 34, { bold: true })] }] }),
  deck: (k) => { const W = 1600, foot = (t = 'pulse.fractionl.ai') => [...name(k, 64, 822, 28), text(k, 736, 818, 800, 40, t, 24, { align: 'right', on: 'ink-soft' })], US = `US fractional leadership, ${DAY}`
    return { width: W, height: 900, slides: [
      { ground: k.hex('paper'), notes: 'The headline is the one on the live share card. The other words are the kit’s own.', boxes: [...name(k, 64, 62, 44), text(k, 58, 190, 1480, 330, 'Read the fractional leadership\nmarket like an instrument.', 104, { bold: true, line: 0.98, letters: -0.045 }), ...plot(k, 64, 600, 1472, 120, { size: 28 }), text(k, 64, 770, 1100, 60, 'The Fractional Working Index, by Fractionl', 32), text(k, 1136, 770, 400, 50, 'pulse.fractionl.ai', 32, { bold: true, align: 'right' })] },
      { ground: k.hex('paper'), notes: swap(64, 1472, { says: '“Band 42 to 51. 100% data coverage.”' }), boxes: [text(k, 60, 52, 1000, 90, 'The reading', 68, { bold: true, letters: -0.042 }), text(k, 1036, 72, 500, 50, DAY, 30, { align: 'right', on: 'ink-soft', still: true }), ...plot(k, 64, 220, 1472, 380, { size: 28, now: 'Stable', band: BAND, nums: true }), ...figure(k, 64, 220, 1472, 380, { size: 350, label: 34 }), ...ticks(k, 64, 630, 1472, 40, 6), fill(64, 712, 40, 40, k.hex('ink'), { group: 'The level', name: 'Shape' }), text(k, 122, 700, 500, 80, 'Stable', 62, { bold: true, letters: -0.04, group: 'The level', name: 'Level' }), text(k, 636, 712, 900, 50, 'Band 42 to 51. 100% data coverage. US fractional leadership.', 28, { align: 'right', still: true }), ...foot(), ...beside(k, W, 500, 40)] },
      { ground: k.hex('paper'), notes: `The weights and the three scores are from the reading of ${DAY}. Replace them with the ones on the site, and move each diamond to its new value. The scale starts ${cm(640)} cm from the left edge, and one point on it is ${cm(8.96)} cm wide. Change the date at the foot too. The scores are rounded. Weighted and added up they come to about 56, and the fixed adjustment of ${D.receipt.link} points brings that to the reading, so keep the line about it.`, boxes: [text(k, 60, 52, 1400, 90, 'Three things go into it', 68, { bold: true, letters: -0.042 }), ...plot(k, 640, 220, 896, 510, { size: 22 }), text(k, 64, 756, 1472, 36, LINKED, 24), ...PILLARS.flatMap((p, i) => { const y = 224 + i * 170, g = { group: p.name }; return [...(i ? [fill(64, y, 1472, 3, k.hex('ink'))] : []), text(k, 64, y + 44, 400, 50, p.name, 34, { bold: true, ...g }), text(k, 64, y + 92, 400, 40, `Weight ${p.weight}%`, 26, { on: 'ink-soft', ...g }), text(k, 460, y + 44, 150, 80, String(p.score), 64, { bold: true, align: 'right', letters: -0.04, ...g }), fill(640 + (p.score * 896) / 100 - 22, y + 68, 44, 44, k.hex('ink'), { ...g, points: [[22, 0], [44, 22], [22, 44], [0, 22]] })] }), ...foot(US)] },
      { ground: k.hex('paper'), notes: `These are the seven readings Pulse published up to ${DAY}. Replace the days and the numbers, and move each bar and each dot to its new place. The scale starts ${cm(340)} cm from the left edge, and one point on it is ${cm(11.96)} cm wide. Change the date at the foot too. Leave a day empty when it has no reading.`, boxes: [text(k, 60, 52, 1400, 90, 'Last seven days', 68, { bold: true, letters: -0.042 }), ...plot(k, 340, 220, 1196, 546, { size: 24 }), ...D.days.flatMap((d, i) => { const y = 224 + i * 78, p = (v) => 340 + (v * 1196) / 100, g = { group: `${Number(d.date.slice(8))} December` }, last = i === 6; return [...(i ? [fill(64, y, 1472, 1.5, '#c5b4b8')] : []), text(k, 64, y + 20, 160, 40, `Dec ${Number(d.date.slice(8))}`, 28, { bold: last, ...g }), text(k, 210, y + 16, 90, 48, String(d.overall), 36, { bold: true, align: 'right', ...g }), fill(p(d.range.low), y + (last ? 33 : 36), p(d.range.high) - p(d.range.low), last ? 14 : 8, k.hex('ink'), g), fill(p(d.overall) - (last ? 17 : 13), y + (last ? 23 : 27), last ? 34 : 26, last ? 34 : 26, k.hex('ink'), { ...g, round: true })] }), ...foot(US)] },
      { ground: k.hex('ink'), notes: `This is the real citation Pulse published on ${DAY}. For another day, press Copy citation on the site and use that sentence word for word, with its own date, figures, level and address. ${PASTE}`, boxes: [...name(k, 64, 62, 44, 'paper'), text(k, 936, 62, 600, 50, 'US fractional leadership', 30, { on: 'paper', align: 'right' }), text(k, 64, 240, 1300, 320, CITE, 56, { on: 'paper', line: 1.32, letters: -0.03 }), fill(64, 690, 1472, 3, k.hex('paper')), text(k, 64, 726, 1472, 60, LINK, 40, { on: 'paper', bold: true })] },
    ] } },
  'one-pager': (k) => { const x = 80, w = 1080, y = 520, h = 330
    return { width: 1240, height: 1754, slides: [{ ground: k.hex('paper'), notes: `${swap(x, w, { level: false, says: '“10 of 10 voting inputs. Band 42 to 51. 100% data coverage.”' })}\nThen change the three weights, and the citation at the foot with its address. ${PASTE}`, boxes: [...name(k, x, 74, 38), text(k, 760, 72, 400, 46, DAY, 28, { align: 'right', on: 'ink-soft', still: true }), text(k, x - 4, 160, 1100, 190, 'Fractional\nWorking Index', 92, { bold: true, line: 0.96, letters: -0.042 }), text(k, x, 356, 1000, 80, 'A daily measure of hiring activity, executive availability and market interest in US fractional leadership.', 27, { line: 1.4 }),
      ...plot(k, x, y, w, h, { size: 24, now: 'Stable', band: BAND, nums: true }), ...figure(k, x, y, w, h, { size: 304, label: 28 }), ...ticks(k, x, y + h + 24, w, 34, 5), text(k, x, y + h + 70, 700, 36, '10 of 10 voting inputs. Band 42 to 51. 100% data coverage.', 23, { on: 'ink-soft', still: true }),
      fill(x, 990, w, 3, k.hex('ink')), text(k, x, 1010, 500, 50, 'What goes into it, by weight', 32, { bold: true }), ...PILLARS.flatMap((p, i) => { const t = 1072 + i * 50; return [...(i ? [fill(x, t, 500, 1.5, '#c5b4b8')] : []), text(k, x, t + 9, 330, 36, p.name, 25, { bold: true }), text(k, x + 330, t + 9, 170, 36, `${p.weight}%`, 25, { align: 'right' })] }),
      text(k, x, 1226, 500, 84, LINKED, 19, { line: 1.35, on: 'ink-soft' }), text(k, 660, 1010, 500, 50, 'How to read it', 32, { bold: true }), text(k, 660, 1076, 500, 190, 'The number stands at its own place on a scale from 0 to 100. The band shows how much the reading depends on which inputs voted. Each tick is one input.', 25, { line: 1.45 }),
      fill(x, 1322, w, 3, k.hex('ink')), text(k, x, 1340, 500, 50, 'What it cannot do', 32, { bold: true }), text(k, x, 1398, 1080, 80, 'It is a private composite. It is not an official index and it is not a forecast. It cannot tell you what to charge.', 25, { line: 1.45 }),
      fill(0, 1498, 1240, 256, k.hex('ink'), { group: 'The citation' }), text(k, x, 1528, 1080, 90, CITE, 27, { on: 'paper', ground: k.hex('ink'), line: 1.42, group: 'The citation' }), text(k, x, 1616, 1080, 40, LINK, 27, { on: 'paper', ground: k.hex('ink'), bold: true, group: 'The citation' }), text(k, x, 1688, 1080, 34, 'Pulse is a Mindmaker LLC company. Mindmaker Ltd in the UK.', 20, { on: 'paper', ground: k.hex('ink') })] }] } },
  'share-card-1200x630': (k) => ({ width: 1200, height: 630, slides: [{ ground: k.hex('paper'), notes: 'Change the headline and the line under the scale. The headline is the one on the live card. The line under the scale names the three things the index measures. A link to a reading gets its own picture from the site, so this card never carries a number.', boxes: [...name(k, 56, 42, 28), text(k, 53, 100, 1110, 170, 'Read the fractional leadership\nmarket like an instrument.', 76, { bold: true, line: 1.03, letters: -0.045 }), ...plot(k, 56, 330, 1088, 160, { size: 23, line: 3 }), text(k, 56, 508, 1090, 40, 'The Fractional Working Index: hiring activity, executive availability and market interest, 0 to 100.', 21.5), text(k, 56, 562, 500, 36, 'pulse.fractionl.ai', 23, { bold: true }), text(k, 644, 562, 500, 36, 'Free index, API and MCP tools', 23, { on: 'ink-soft', align: 'right' })] }] }),
  'linkedin-company-banner-1512x256': (k) => ({ width: 1512, height: 256, slides: [{ ground: k.hex('paper'), notes: 'Change the words. The company logo covers the lower left, so keep every word where it is now or further right. Save the slide as a PNG, 1512 by 256 pixels.', boxes: company(k) }] }),
  'x-header-1500x500': (k) => ({ width: 1500, height: 500, slides: [{ ground: k.hex('paper'), notes: 'Change the words. The profile picture covers the lower left, so keep every word between 460 and 1460 pixels from the left. Save the slide as a PNG, 1500 by 500 pixels.', boxes: header(k) }] }),
}
const company = (k) => [...plot(k, 0, 196, 1512, 60, { names: false, foot: false }), text(k, 420, 42, 1050, 130, 'Read the fractional leadership\nmarket like an instrument.', 58, { bold: true, line: 1.04, letters: -0.045 })]
const header = (k) => [...plot(k, 0, 390, 1500, 110, { names: false, foot: false }), text(k, 470, 184, 990, 160, 'Read the fractional leadership\nmarket like an instrument.', 74, { bold: true, line: 1.02, letters: -0.045 })]

const one = (k, width, height, boxes) => k.slidePages({ width, height, slides: [{ ground: k.hex('paper'), boxes }] })[0].replace(/<section class="page" style="/, '<div style="position:absolute;inset:0;').replace(/<\/section>$/, '</div>')
const art = {
  // The band mark as it stands on the chart: the band behind it, as wide as its two ends.
  'profile-picture-1080': (k) => { const u = 760 / 34, x = 160, y = 540 - 6 * u, i = k.hex('ink'); return one(k, 1080, 1080, [fill(x, 0, 34 * u, 1080, k.hex('band-flat')), fill(x, y + 4.5 * u, 34 * u, 3 * u, i), fill(x, y, 3 * u, 12 * u, i), fill(x + 31 * u, y, 3 * u, 12 * u, i), fill(x + 13 * u, y, 12 * u, 12 * u, i, { round: true })]) },
  'linkedin-company-banner-1512x256': (k) => one(k, 1512, 256, company(k)),
  'x-header-1500x500': (k) => one(k, 1500, 500, header(k)),
}
const crop = () => '.crop .art{outline:1px solid var(--ink)}.crop{background:var(--paper)}.crop .head{font:700 32px/1 B612;letter-spacing:-.04em;border:0}.crop .say span,.crop p{font:400 17px/1.4 B612!important}.crop .say b{font:700 17px/1.4 B612!important}'

export default { page, least: 14, css, book, art, slides, crop }
