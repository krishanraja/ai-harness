// krishraja.com's own pages. Each one is 1440 by 900, the laptop window the site was drawn for, so every letter, rule and
// margin here is printed at the size it has on the site. Sky opens, white is read, ink proves, and a page is cut once at most.
const page = { width: 1440, height: 900 }
const LEAN = 0.1817 // tan 10.3 degrees, as scripts/generate-brand.mjs has it
/** A panel whose left edge is the cut: its top corner sits in by the height times tan 10.3. */
const cutEdge = (w, h) => [[+(h * LEAN).toFixed(1), 0], [w, 0], [w, h], [0, h]]
const clip = (h) => `clip-path:polygon(${(h * LEAN).toFixed(1)}px 0,100% 0,100% 100%,0 100%)`

const css = (k) => `
.page{background:var(--white);color:var(--ink);font:500 20px/1.44 var(--font-body)}
.page p,.page h1,.page h2,.page h3,.page li,.page td,.page span,.page b{text-wrap:balance}
.d{font-family:var(--font-display);font-weight:800;letter-spacing:-.008em;word-spacing:.06em}
.hero,.xl{word-spacing:.08em}.ask,.section,.figure,.saying,.row,.heading{word-spacing:.06em}
.xl{font:800 124px/.9 var(--font-display);letter-spacing:-.02em}
strong{font-weight:700}.six{font-weight:600}.q{color:var(--quiet)}
.at{position:absolute}.fill{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.top{position:absolute;left:48px;right:48px;top:64px;display:grid;grid-template-columns:1fr 560px;column-gap:60px;align-items:last baseline}
.no{position:absolute;right:48px;bottom:34px;font:600 17px/1 var(--font-body)}
.on-ink{background:var(--ink);color:var(--white)}.on-sky{background:var(--sky)}.on-mist{background:var(--mist)}
.file{font:600 17px/1.4 var(--font-body);overflow-wrap:anywhere;text-wrap:wrap!important}
.rules>*{border-top:2px solid var(--ink)}.on-ink .rules>*{border-color:var(--line-on-ink);border-top-width:1px}

.folders{position:absolute;left:48px;right:48px;top:236px;display:grid;grid-template-columns:1fr 1fr;column-gap:72px}
.folders>div{display:grid;grid-template-columns:216px 1fr;column-gap:24px;padding:16px 0 0;height:112px;border-top:2px solid var(--ink);align-content:start}
.folders .file{margin-top:2px;color:var(--quiet)}

.voice{position:absolute;left:832px;right:48px;top:84px}
.voice p{padding:17px 0 19px;border-top:2px solid var(--ink);font-size:21px;line-height:1.36}

.k{position:absolute;border:0 dashed var(--ink)}
.three{position:absolute;top:0;bottom:0;padding:60px 48px}
.three h2{font:800 92px/.9 var(--font-display);letter-spacing:-.02em}
.three .hex{font:700 28px/1.2 var(--font-body)}
.three .on{position:absolute;left:48px;right:40px;bottom:84px}
.three .on div{display:flex;justify-content:space-between;border-top:2px solid currentColor;padding:9px 0 10px}
.tone{position:absolute;left:48px;right:48px;top:196px;border-collapse:collapse;width:1344px}
.tone td{border-top:2px solid var(--ink);height:66px;padding:0 20px 0 0;vertical-align:middle;line-height:1.3}
.tone i{display:block;width:112px;height:46px;border:1px solid var(--line)}
.tiles{position:absolute;left:48px;right:48px;bottom:84px;display:grid;grid-template-columns:372px repeat(4,1fr);column-gap:0}
.tiles>div+div{padding:12px 14px 13px;color:var(--ink);font-size:17px;line-height:1.36}
.grounds{position:absolute;left:0;right:0;top:216px;bottom:0;display:grid;grid-template-columns:repeat(4,1fr)}
.grounds>div{padding:40px 40px 0 48px;position:relative}
.grounds>div:nth-child(2){border-top:2px solid var(--ink);padding-top:38px}
.btn{display:inline-flex;align-items:center;justify-content:center;height:60px;padding:0 24px;background:var(--ink);color:var(--white);font:700 20px/1 var(--font-body);white-space:nowrap}
.btn.w{background:var(--white);color:var(--ink)}
.ringed{outline:3px solid var(--ink);outline-offset:3px}.on-ink .ringed{outline-color:var(--sky)}
.lk{font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}

.sizes{position:absolute;left:48px;right:48px}
.sizes>div{display:grid;column-gap:32px;border-top:2px solid var(--ink);align-items:start}
.sizes .say b{font-weight:700;margin-right:6px}.sizes .say p{text-wrap:pretty}
.cols>div{grid-template-columns:560px 348px 1fr;padding:17px 0 20px}
.tight>div{padding:12px 0 13px}
.sizes>div>:not(.say){text-wrap:balance}
.heads{display:grid;column-gap:32px;font-weight:700;position:absolute;left:48px;right:48px}

.guide{position:absolute;background:var(--mist)}
.n{position:absolute;font:700 17px/1 var(--font-body)}
.talks{position:absolute;left:48px;right:48px}
.talks>div{display:grid;grid-template-columns:300px 440px 560px;column-gap:22px;align-items:baseline;border-top:2px solid var(--ink);padding:26px 0 0;height:164px}
.measures{position:absolute;left:48px;right:48px;top:204px;border-collapse:collapse;width:1344px}
.measures td{border-top:2px solid var(--ink);padding:0 16px 0 0;height:68px;line-height:1.36;vertical-align:middle}.measures tr:first-child td{height:36px}

.half{position:absolute;top:0;bottom:0;width:720px;padding:56px 56px 0 48px}
.states{display:grid;grid-template-columns:auto 1fr;column-gap:28px;row-gap:22px;align-items:center;margin-top:34px}
.photo{position:absolute;overflow:hidden}.photo img{display:block;width:100%;height:100%;object-fit:cover}
.under{position:absolute;border-top:2px solid var(--ink);padding-top:12px;font-size:18px;line-height:1.36}
.frames{position:absolute;left:48px;right:48px;top:196px;display:grid;grid-template-columns:repeat(2,1fr);gap:24px 48px}
.frames>div{height:192px;position:relative}
.mini{position:relative;overflow:hidden}
.sig{position:absolute}
.rl{position:absolute;top:52px}.rl p{font-size:23px;line-height:1.32;padding:18px 0 21px;border-top:2px solid currentColor}
`
const small = (k) => ({ portrait: { width: 1024, on: k.hex('behind') }, headshot: { width: 800, on: k.hex('mist') }, 'white-chair': { width: 700, on: k.hex('behind') } })
const shot = (k, name, attrs = '') => `<img src="${k.small(name)}" alt="${k.esc(k.pictures.find((p) => p.name === name).alt)}" ${attrs}>`
const no = (n) => `<div class="no">${n}</div>`
const top = (h, p) => `<div class="top"><h1 class="section">${h}</h1><p>${p}</p></div>`
const sized = (k, s, phone) => { const p = phone ? k.phones.get(s.name) ?? s : s; return `font-size:${p.fontSize};line-height:${p.lineHeight};${p.letterSpacing ? `letter-spacing:${p.letterSpacing};` : ''}` }
const px = (v) => `${Math.round(parseFloat(v) * 10) / 10}`

const book = {
  cover: (k) => [
    `<div class="fill on-sky"></div>
     <div class="at" style="right:0;top:0;width:860px;height:900px;background:var(--behind);${clip(900)}">${shot(k, 'portrait', 'class="fill" style="object-position:50% 22%"')}</div>
     <h1 class="xl at" style="left:48px;top:84px;font-size:140px">Krish<br>Raja</h1>
     <div class="at" style="left:48px;top:372px;width:440px"><p class="context">The brand book of krishraja.com</p></div>
     <p class="at" style="left:48px;bottom:48px;width:430px;font-size:18px">Each page is 1440 by 900, the size of a laptop window. Every type sample is printed at the size it has on the site.</p>`,
    `${top('What is in the folder.', k.esc(k.is))}
     <div class="folders">${[
      ['00 START HERE.md', 'Which file to use for which job, and what is still waiting for a yes.', ''],
      ['logos', 'The name for a dark, a light and a sky ground, and in one ink. The cut, as a shape.', 'krishraja-name-on-light.svg'],
      ['icons', 'The cartoon in a sky disc, for tabs, phones and very small spaces.', 'icon-192.png'],
      ['colours', 'Every colour, to look at, to copy, or for code.', 'palette.pdf, palette.txt, tokens.css'],
      ['fonts', 'Piazzolla and Sofia Sans, free to use. Install them before you open a template.', 'Piazzolla-ExtraBold.ttf, SofiaSans-Medium.ttf'],
      ['Imagery', 'Three photographs that are already on the site, and what is known about their rights.', 'RIGHTS.csv'],
      ['Templates', 'A talk, a page for organisers, a slide, a post and a banner, all for PowerPoint.', 'krishraja-speaker-deck.pptx'],
      ['Channel art', 'The share card, the profile picture and two banners, with the biographies.', 'bios-and-descriptions.txt'],
      ['Email', 'A signature and the banner under it.', 'krishraja-signature.html'],
      ['manifest.json', 'The list a program reads: every file, its size and where it came from.', ''],
    ].map(([a, b, c]) => `<div><b class="heading">${a}</b><div><p>${b}</p>${c ? `<p class="file">${c}</p>` : ''}</div></div>`).join('')}</div>${no(2)}`,
    `<div class="fill on-sky"></div><h1 class="ask at" style="left:48px;top:84px;font-size:86px;line-height:1;white-space:nowrap">${k.esc(k.words.voice[0]).replace('does ', '<br>does ').replace('who ', '<br>who ').replace('the call', '<br>the call')}</h1>
     <p class="at" style="left:48px;top:456px;width:560px">This is how he opens: a question the audience already has, in words they would use, with no term to look up.</p>
     <div class="at" style="left:48px;bottom:84px;width:560px"><p class="six">Who it is for</p>${k.words.who.map((t) => `<p style="margin-top:10px">${k.esc(t)}</p>`).join('')}</div>
     <div class="voice">${k.words.voice.slice(1).map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>${no(3)}`,
  ],
  logo: (k) => {
    const [name, cut] = k.marks, icon = (n) => k.icons.find((i) => i.name === n).url
    const v = name.variants[0], w = 660, h = (w * v.height) / v.width, cap = h * 0.695
    const edge = `width:${w + cap * 2}px;height:${h + cap * 2}px`
    return [
      `<div class="at on-sky" style="left:0;top:0;width:960px;bottom:0"></div><div class="at on-ink" style="right:0;top:0;width:480px;height:450px"></div>
       <h1 class="heading at" style="left:48px;top:56px">${name.title}</h1>
       <div class="at" style="left:${480 - w / 2 - cap}px;top:${400 - h / 2 - cap}px;${edge};border:1px dashed var(--ink)"></div>
       ${k.mark('name', 'on-colour-sky', `class="at" style="left:${480 - w / 2}px;top:${400 - h / 2}px;width:${w}px"`)}
       <div class="at" style="left:48px;bottom:60px;width:400px"><p>${k.esc(name.clearSpace.text)}</p></div>
       <div class="at" style="left:500px;bottom:60px;width:420px"><p>${k.esc(k.words.logo[0])}</p></div>
       ${k.mark('name', 'on-dark', 'class="at" style="left:1020px;top:188px;width:360px"')}${k.mark('name', 'on-light', 'class="at" style="left:1020px;top:638px;width:360px"')}
       <p class="file at" data-over="1" style="left:1020px;top:376px;color:var(--white)">krishraja-name-on-dark.svg</p><p class="file at" style="left:1020px;top:826px">krishraja-name-on-light.svg</p>${no(4)}`,
      `${top('One rule for small sizes.', k.esc(name.smallest.text))}
       <div class="at rules" style="left:48px;top:268px;width:640px">
         ${[[360, 'Any size you like, above the least'], [180, 'A page header or a slide'], [120, 'The least: 120 pixels, or 25 millimetres']].map(([n, t]) => `<div style="display:grid;grid-template-columns:392px 1fr;align-items:center;height:${n === 360 ? 132 : 92}px">${k.mark('name', 'on-light', `style="width:${n}px"`)}<p>${t}</p></div>`).join('')}
         <div style="display:grid;grid-template-columns:392px 1fr;align-items:center;height:124px"><span style="display:flex;gap:24px;align-items:center"><img src="${icon('icon-192.png')}" alt="The icon" width="88" height="88"><img src="${icon('icon-192.png')}" alt="" width="48" height="48"><img src="${icon('favicon-32x32.png')}" alt="" width="32" height="32"><img src="${icon('favicon-16x16.png')}" alt="" width="16" height="16"></span><p>Below that, the icon: 88, 48, 32 and 16 pixels here</p></div>
       </div>
       <div class="at" style="left:832px;right:48px;top:268px">${k.words.logo.slice(1).map((t) => `<p style="border-top:2px solid var(--ink);padding:16px 0 22px">${k.esc(t)}</p>`).join('')}
         <div style="border-top:2px solid var(--ink);padding:16px 0 0"><p><strong>Which file.</strong> The end of each name says the ground it is for.</p>
         ${[['krishraja-name-on-dark.svg', 'on ink or a dark picture'], ['krishraja-name-on-light.svg', 'on white or mist'], ['krishraja-name-on-colour-sky.svg', 'on sky'], ['krishraja-name-black.svg', 'one ink, on paper'], ['krishraja-name-white.svg', 'one ink, reversed'], ['krishraja-logos-print.pdf', 'for a printer']].map(([a, b]) => `<p style="display:grid;grid-template-columns:320px 1fr;margin-top:7px;font-size:18px"><span class="six">${a}</span><span>${b}</span></p>`).join('')}
         <p style="margin-top:14px" class="q">Each SVG has a PNG beside it, 2400 pixels wide, for programs that refuse SVG.</p></div></div>${no(5)}`,
      `<div class="at on-sky" style="left:0;top:0;bottom:0;width:800px"></div>
       <div class="at" style="left:180px;top:0;width:620px;height:900px;background:var(--behind);${clip(900)}">${shot(k, 'portrait', 'class="fill" style="object-position:50% 22%"')}</div>
       <div class="at" style="left:180px;top:0;height:900px;border-left:2px dashed var(--ink)"></div>
       <div class="at d" style="left:198px;top:22px;font-size:36px;line-height:1.08">10.3°</div><p class="at" style="left:48px;top:26px;width:120px;font-size:18px;line-height:1.36">900 tall, so the top moves in by 164</p>
       <h1 class="section at" style="left:856px;top:64px">${cut.title}</h1>
       <div class="at" style="left:856px;right:48px;top:156px">${[...k.words.cut, cut.smallest.text, cut.clearSpace.text].map((t) => `<p style="border-top:2px solid var(--ink);padding:12px 0 14px;font-size:19px;line-height:1.38">${k.esc(t)}</p>`).join('')}
       <p style="border-top:2px solid var(--ink);padding:12px 0 0;font-size:19px;line-height:1.38"><strong>As a file:</strong> krishraja-cut-on-colour-sky.svg. It is square, so fit it to the height of your panel and widen it from the right. <strong>In PowerPoint:</strong> swap the photograph in any template and it keeps its edge.</p></div>${no(6)}`,
    ]
  },
  colours: (k) => {
    const c = (n) => k.colours.find((x) => x.name === n), t = (n) => c(n).themes[0]
    const block = (n, x, w, cls) => `<div class="three ${cls}" style="left:${x}px;width:${w}px"><h2>${n[0].toUpperCase()}${n.slice(1)}</h2><p class="hex" style="margin-top:24px">${t(n).hex}</p><p>RGB ${t(n).rgb}</p><p style="margin-top:22px">${k.esc(c(n).usage)}</p><div class="on"><p class="six" style="margin-bottom:8px">Words on it, and how clearly they read</p>${t(n).sits.slice(0, 3).map((s) => `<div><span>${s.name}</span><span class="six">${(Math.floor(s.ratio * 10) / 10).toFixed(1)} to 1</span></div>`).join('')}</div></div>`
    const rest = k.colours.filter((x) => !['sky', 'ink', 'white'].includes(x.name))
    return [
      `${block('sky', 0, 560, 'on-sky')}${block('white', 560, 440, '')}${block('ink', 1000, 440, 'on-ink')}<div class="no" data-over="1" style="color:var(--white)">7</div>`,
      `${top('Seven more colours.', k.esc(k.words.colour[0]))}<table class="tone" style="top:220px">${rest.map((x) => `<tr><td style="width:144px"><i style="${x.name === 'line-on-ink' ? 'background:linear-gradient(var(--line-on-ink),var(--line-on-ink)) var(--ink)' : `background:${x.themes[0].hex}`}"></i></td><td class="heading" style="width:186px">${x.name}</td><td class="six" style="width:122px">${x.themes[0].hex}</td><td style="width:262px;white-space:nowrap">RGB ${x.themes[0].rgb}${x.themes[0].hex.length > 7 ? ', at 40%' : ''}</td><td>${k.esc(x.usage)}</td></tr>`).join('')}</table>
       ${k.asides.map((a) => `<div class="tiles"><div style="padding-right:28px;font-size:18px;line-height:1.36"><strong>${a.name}.</strong> ${k.esc(a.where)}.</div>${a.colours.map((x) => `<div style="background:${x.hex}"><strong>${x.name}</strong><br>${x.hex}</div>`).join('')}</div>`).join('')}${no(8)}`,
      `${top('Choose the ground first.', `${k.esc(k.uses.then)} ${k.esc(k.words.colour[1])}`)}
       <div class="grounds">${[['sky', 'on-sky', 'Open and ask', 'Who will be in the room?', 'Ink words, ink rules and an ink button.', 'Ask about a keynote'], ['white', '', 'Read', 'Talks for your audience', 'Ink words. Rules between rows are solid ink, 2px thick.', 'Ask about a keynote'], ['ink', 'on-ink', 'Prove', 'The commercial record', 'White words and a white button. The rule is white at 40%.', 'Ask about a keynote'], ['mist', 'on-mist', 'Set aside', 'A short speaker bio', 'An aside, or the inside of a form field. Ink words.', 'Ask about a keynote']].map(([n, cls, job, h, p, b]) => `<div class="${cls}"><p class="six">${n[0].toUpperCase()}${n.slice(1)}: ${job.toLowerCase()}</p><h2 class="row" style="margin-top:16px;height:78px">${h}</h2><p style="margin-top:14px;height:90px">${p}</p><div style="border-top:${n === 'ink' ? '1px solid var(--line-on-ink)' : '2px solid var(--ink)'};margin:18px 0 26px"></div><span class="btn ${n === 'ink' ? 'w' : ''}">${b}</span><p style="margin:34px 0 14px" class="six">With the keyboard on it</p><span class="btn ringed ${n === 'ink' ? 'w' : ''}" style="margin-left:6px">${b}</span></div>`).join('')}</div><div class="no">9</div>`,
    ]
  },
  type: (k) => {
    const s = (n) => k.styles.find((x) => x.name === n), P = (n) => k.phones.get(n) ?? s(n)
    const say = (n) => { const a = s(n), b = P(n); return `<div class="say" style="font-size:18px;line-height:1.36"><p><b>${n}</b> ${px(a.fontSize)}px${b.fontSize === a.fontSize ? ' on both' : `, ${px(b.fontSize)}px on a phone`}</p><p>Line height ${a.lineHeight}${b.lineHeight === a.lineHeight ? '' : `, ${b.lineHeight} on a phone`}, weight ${a.fontWeight}</p><p style="margin-top:4px" class="q">${k.esc(a.usage)}</p></div>` }
    const line = (n, wide, narrow) => `<div><div class="${n}">${wide ?? k.esc(s(n).sample)}</div><div class="${n}" style="${sized(k, s(n), true)}">${narrow ?? wide ?? k.esc(s(n).sample)}</div>${say(n)}</div>`
    const heads = (y) => `<div class="heads" style="top:${y}px;grid-template-columns:560px 348px 1fr"><span>On a laptop</span><span>On a phone</span><span>Name and use</span></div>`
    const f = k.families, wide = 'class="at" style="left:640px;right:48px;top:54px"'
    return [
      `<h1 class="heading at" style="left:48px;top:56px">${f[0].family} says it.</h1><p ${wide}>${k.esc(f[0].usage)} Both columns are at true size.</p>
       ${heads(136)}<div class="sizes cols" style="top:172px">${line('hero', 'Your AI<br>Chief<br>of Staff.')}${line('ask', 'Get in touch.')}${line('section', 'Your choice of<br>engagement.')}</div>${no(10)}`,
      `<h1 class="heading at" style="left:48px;top:56px">Figures, sayings and rows.</h1><p ${wide}>${k.esc(k.words.type[1])}</p>
       ${heads(176)}<div class="sizes cols" style="top:212px">${['figure', 'saying', 'row', 'heading'].map((n) => line(n)).join('')}</div>${no(11)}`,
      `<h1 class="at" style="left:48px;top:52px;font:800 34px/1.05 var(--font-body)">${f[1].family} does everything else.</h1><p ${wide}>${k.esc(f[1].usage)}</p>
       ${heads(132)}<div class="sizes cols tight" style="top:166px">${['lead', 'context', 'reading', 'button', 'tab', 'small'].map((n) => line(n)).join('')}</div>${no(12)}`,
    ]
  },
  shape: (k) => {
    const v = (n) => k.spacing.find((x) => x.name === n), ph = (n) => k.phones.get(n) || v(n).value
    const talks = [['Business strategy', TALKS[0]], ['Leadership teams', TALKS[1]], ['Creative and product teams', TALKS[2]]]
    return [
      `<div class="guide" style="inset:0"></div><div class="at" style="left:48px;right:48px;top:84px;bottom:84px;background:var(--white)"></div>
       <span class="n" style="left:14px;top:440px">48</span><span class="n" style="right:14px;top:440px">48</span><span class="n" style="left:48px;top:34px">84 above what a section holds, and 84 below it</span>
       <div class="top" style="top:84px"><h1 class="section">Every edge is square,<br>every list is ruled.</h1><p>${k.esc(k.words.layout[2])}</p></div>
       <div class="talks" style="top:${84 + 120 + 44}px">${talks.map(([a, [b, c]]) => `<div><strong>${a}</strong><h3 class="row">${b}</h3><p>${c}</p></div>`).join('')}</div>
       <p class="at" style="left:48px;bottom:84px;width:700px">${k.esc(k.words.layout[0])}</p>${no(13)}`,
      `${top('The spaces that matter.', 'Each one is read from the site’s own code. On a phone, up to 767px wide, use the second column.')}
       <table class="measures"><tr style="font-weight:700"><td style="width:220px;border:0">Name</td><td style="width:150px;border:0">Laptop</td><td style="width:462px;border:0">Phone</td><td style="border:0">What it is</td></tr>${k.spacing.filter((x) => !x.name.endsWith('-phone')).map((x) => `<tr><td class="heading">${x.name}</td><td>${x.value}</td><td>${ph(x.name)}</td><td>${k.esc(x.usage)}</td></tr>`).join('')}</table>${no(14)}`,
      `<div class="half" style="left:0"><h1 class="section">One button.</h1><p style="margin-top:14px;width:560px">${k.esc(k.words.components[0])}</p>
         <div class="states"><span class="btn">Ask about a keynote</span><span>At rest</span><span class="btn" style="background:var(--ink-hover)">Ask about a keynote</span><span>Pointed at</span><span class="btn ringed" style="margin:6px">Ask about a keynote</span><span>Reached by keyboard</span></div>
         <p style="margin-top:40px"><span class="lk">See the Maven session</span></p><p style="margin-top:10px">${k.esc(k.words.components[1])} It is 44px tall to a finger.</p>
         <div style="display:flex;gap:21px;margin-top:38px" class="tab"><span style="font-weight:800;border-bottom:3px solid;padding-bottom:5px">Media</span><span>Immersion</span><span>Sprint</span><span>Ongoing</span></div><p style="margin-top:12px">${k.esc(k.words.layout[3])} The chosen one is heavier and underlined. ${k.esc(k.words.layout[4])}</p></div>
       <div class="half on-ink" style="left:720px"><h2 class="section">On ink, it turns white.</h2><p style="margin-top:14px;width:560px">${k.esc(k.words.components[2])}</p>
         <div class="states"><span class="btn w">Ask about a keynote</span><span>At rest</span><span class="btn w" style="background:var(--sky)">Ask about a keynote</span><span>Pointed at</span><span class="btn w ringed" style="margin:6px">Ask about a keynote</span><span>Reached by keyboard</span></div>
         <div style="border-top:1px solid var(--line-on-ink);border-bottom:1px solid var(--line-on-ink);margin-top:44px;padding:24px 0 26px;display:grid;grid-template-columns:auto 1fr;column-gap:36px;align-items:center"><span class="figure">$55M P&amp;L</span><span style="display:flex;flex-wrap:wrap;gap:6px 5px">${'<i style="width:9px;height:26px;background:var(--sky);transform:skewX(-10.3deg)"></i>'.repeat(55)}</span></div><p style="margin-top:14px">A figure on ink, with one bar for each unit in it: 55 bars for $55M.</p></div><div class="no" data-over="1" style="color:var(--white)">15</div>`,
    ]
  },
  pictures: (k) => {
    const p = (n) => k.pictures.find((x) => x.name === n)
    const box = (n, x, y, w, h, pos, note) => `<div class="photo" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${shot(k, n, `style="object-position:${pos}${n === 'white-chair' ? ';transform:scale(1.03)' : ''}"`)}</div><div class="under" style="left:${x}px;top:${y + h + 14}px;width:${w}px"><strong>${n[0].toUpperCase()}${n.slice(1).replace('-', ' ')}, ${p(n).width} by ${p(n).height}</strong><br>${note}<br><span class="file q">${p(n).file}</span></div>`
    return `${top('Three photographs.', k.esc(k.words.pictures[0]))}
      ${box('portrait', 48, 196, 440, 440, '50% 0', 'Opens the site, behind the cut. Prints up to 87mm wide at 300 dots to the inch.')}
      ${box('headshot', 528, 196, 340, 440, '50% 0', 'For a programme or a speaker page. Prints up to 68mm wide. Put it on sky.')}
      ${box('white-chair', 908, 196, 484, 258, '50% 50%', 'Beside a talk. A video still, too small for print. The site already stretches it a little, so go no wider than 750.')}
      <div class="under" style="left:908px;top:650px;width:484px"><strong>Ask before you publish.</strong> Nothing records who took these. Krish uses them on his own site. Ask him for the photographer’s name, and for larger files, before print or a programme.</div>
      <p class="at" style="left:48px;bottom:34px;width:1100px;font-size:18px">${k.esc(k.words.pictures[1])} ${k.esc(k.words.pictures[2])}</p>${no(16)}`
  },
  motion: (k) => {
    const word = '<span class="ask" style="position:absolute;left:0;top:44px;white-space:nowrap">Get in touch.</span>'
    const f = (body, t) => `<div style="border-top:1px solid var(--line-on-ink)">${body}<span class="at" style="left:0;top:142px;font-size:18px">${t}</span></div>`
    return `<div class="fill on-ink"><div class="top"><h1 class="section">How a heading arrives.</h1><p>${k.esc(k.words.motion[0])}</p></div>
      <div class="frames">
        ${f('<i class="at" style="left:0;top:38px;width:536px;height:96px;border:1px dashed var(--line-on-ink)"></i>', 'Before you reach it, its room is kept')}${f('<i class="at" style="left:0;top:38px;width:300px;height:96px;background:var(--sky)"></i>', 'A sky bar runs across from the left')}
        ${f('<i class="at" style="left:0;top:38px;width:536px;height:96px;background:var(--sky)"></i>', '0.6 seconds: the bar covers the line')}${f(`${word}`, '1.2 seconds: it has gone on, and the words stay')}</div>
      <div class="at" style="left:48px;right:48px;bottom:84px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:40px">${k.words.motion.slice(1).map((t) => `<p style="border-top:1px solid var(--line-on-ink);padding-top:14px">${k.esc(t)}</p>`).join('')}</div><div class="no">17</div></div>`
  },
  channels: (k) => {
    const c = (n) => k.channel.find((x) => x.name.startsWith(n)), file = (n) => `<p class="file q">${c(n).file}</p>`
    return `${top('His channels.', 'Files marked proposed are waiting for Krish to say yes. Show him, and publish nothing until the kit says live.')}
      <img class="at" src="${c('linkedin').url}" alt="The LinkedIn banner" style="left:48px;top:196px;width:792px"><div class="under" style="left:48px;top:408px;width:792px"><strong>LinkedIn banner, proposed.</strong> The profile picture covers the lower left, so nothing is there.${file('linkedin')}</div>
      <img class="at" src="${c('x-header').url}" alt="The X header" style="left:48px;top:508px;width:792px"><div class="under" style="left:48px;top:786px;width:792px"><strong>X header, proposed.</strong> <span class="file q">${c('x-header').file}</span></div>
      <img class="at" src="${c('share').url}" alt="The share card" style="left:888px;top:196px;width:504px"><div class="under" style="left:888px;top:475px;width:504px"><strong>Share card, live.</strong> A shared link shows it by itself.${file('share')}</div>
      <img class="at" src="${c('profile').url}" alt="The profile picture" style="left:888px;top:584px;width:216px;border-radius:50%"><div class="under" style="left:1136px;top:584px;width:256px"><strong>Profile picture, proposed.</strong> Shown here cut to the circle that most networks use.${file('profile')}</div>${no(18)}`
  },
  speaker: (k) => {
    const mini = (name, n, w) => { const d = k.templates.find((t) => t.name === name).slides, one = k.slidePages({ ...d, slides: [d.slides[n]] })[0], s = w / d.width; return `<div style="width:${w}px;height:${Math.round(d.height * s)}px;outline:1px solid var(--line)">${one.replace('<section class="page" style="', `<div class="mini" style="width:${d.width}px;height:${d.height}px;zoom:${s};`).replace(/<\/section>$/, '</div>')}</div>` }
    const deck = k.templates.find((t) => t.name === 'speaker-deck').slides.slides
    return [
      `${top('A talk, ready to edit.', 'Seven slides in krishraja-speaker-deck.pptx. The words are real boxes in his own fonts. Swap the photograph and it keeps its cut.')}
       <div class="at" style="left:48px;top:196px;display:grid;grid-template-columns:repeat(4,315px);gap:12px 28px">${deck.map((_, i) => `<div${i ? '' : ' style="grid-column:span 2;grid-row:span 2"'}>${mini('speaker-deck', i, i ? 315 : 658)}<p style="margin-top:6px;font-size:18px">${['Title', 'The question', 'Three points', 'One line', 'A figure', 'A picture', 'The close'][i]}</p></div>`).join('')}<p style="grid-column:span 2;align-self:center">${k.esc(k.words.do[0])} One idea to a slide. If a slide needs more than forty words, make it two.</p></div>${no(19)}`,
      `<div class="at" style="left:48px;top:64px">${mini('speaker-one-sheet', 0, 520)}</div>
       <div class="at" style="left:640px;top:64px;width:752px"><h1 class="section">One page for an organiser.</h1><p style="margin-top:16px;width:620px">krishraja-speaker-one-sheet.pptx holds the biography, three talks and one way to ask. Send the PDF beside it as it is, once Krish has said yes to it.</p></div>
       <div class="at" style="left:640px;top:250px">${mini('intro-slide', 0, 430)}</div><p class="at" style="left:640px;top:500px;width:430px;font-size:18px"><strong>Walk-on slide.</strong> For the organiser to show while he walks to the stage.</p><p class="file at" style="left:640px;top:553px">krishraja-intro-slide.pptx</p>
       <div class="at" style="left:1112px;top:250px">${mini('linkedin-post-1080x1350', 0, 280)}</div><p class="at" style="left:1112px;top:612px;width:280px;font-size:18px"><strong>A post that announces a talk.</strong> </p><p class="file at" style="left:1112px;top:640px;width:280px">krishraja-linkedin-<br>post-1080x1350.pptx</p>
       <div class="at" style="left:640px;top:620px;width:430px;border-top:2px solid var(--ink);padding-top:18px">${email.signature(k)}</div><p class="at" style="left:640px;top:806px;width:430px;font-size:18px"><strong>Email signature.</strong></p><p class="file at" style="left:640px;top:833px">krishraja-signature.html</p>${no(20)}`,
    ]
  },
  rules: (k) => `<div class="at on-sky" style="left:0;top:0;bottom:0;width:640px"><div class="rl" style="left:48px;width:530px"><h1 class="ask" style="margin-bottom:24px">Do</h1>${k.words.do.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div></div>
    <div class="at on-ink" style="left:640px;top:0;bottom:0;right:0"><div class="rl" style="left:56px;right:48px"><h2 class="ask" style="margin-bottom:24px">Never</h2>${k.words.never.map((t) => `<p style="border-top:1px solid var(--line-on-ink);padding:17px 0 20px">${k.esc(t)}</p>`).join('')}</div></div><div class="no" data-over="1" style="color:var(--white)">21</div>`,
}

const face = (k, n) => (n === 'P' ? k.face('Piazzolla', 800) : k.face('Sofia Sans', n))
const t = (k, x, y, w, h, text, size, line, f, colour = 'ink', more = {}) => ({ x, y, w, h, text, size, line, face: face(k, f), colour: k.hex(colour), ...(f === 'P' ? size > 70 ? { letters: -0.02, gap: 0.08 } : { letters: -0.008, gap: 0.06 } : {}), ...more })
const flat = (k, x, y, w, h, c, more = {}) => ({ x, y, w, h, fill: k.hex(c), ...more })
/** A photograph that fills its box, trimmed like object-fit: cover, with the cut down its left edge. */
const photo = (k, name, x, y, w, h, { at = [0.5, 0.22], cut = true } = {}) => {
  const p = k.pictures.find((q) => q.name === name), s = Math.max(w / p.width, h / p.height) * (name === 'white-chair' ? 1.03 : 1), a = 1 - w / s / p.width, b = 1 - h / s / p.height
  return { x, y, w, h, picture: k.picture(`Imagery/${p.web}`), alt: p.alt, name: 'Photograph', crop: [a * at[0], b * at[1], a * (1 - at[0]), b * (1 - at[1])], ...(cut ? { points: cutEdge(w, h) } : {}) }
}
const rule = (k, x, y, w, c = 'ink', h = 2) => flat(k, x, y, w, h, c)
const bio = (k, where) => k.recipe.bios.find((b) => b.where.startsWith(where)).text
const TALKS = [['The Autonomous Business', 'Which parts of a business can already run with AI? Follow a piece of work from brief to delivery and see the decisions I still make myself.'], ['The Agentic Org Chart', 'Who briefs an AI agent, who checks its work and who answers when it gets something wrong? The room leaves with a way to draw its own.'], ['Vibe Coding', 'How a team moves from a brief to working software, and where judgement matters most.']]

const slides = {
  'speaker-deck': (k) => ({ width: 1280, height: 720, slides: [
    { ground: k.hex('sky'), boxes: [photo(k, 'portrait', 660, 0, 620, 720), t(k, 64, 72, 640, 330, 'The\nAutonomous\nBusiness', 108, 0.92, 'P', 'ink', { title: true }), t(k, 64, 560, 520, 40, 'Krish Raja', 30, 1.2, 700), t(k, 64, 600, 520, 40, 'The event, the city and the date', 24, 1.3, 500)] },
    { ground: k.hex('white'), boxes: [t(k, 64, 72, 1100, 400, 'Which parts of\na business can already\nrun with AI?', 100, 0.96, 'P', 'ink', { title: true }), t(k, 64, 540, 620, 110, 'Follow a piece of work from brief to delivery\nand see the decisions I still make myself.', 28, 1.36, 500)] },
    { ground: k.hex('white'), boxes: [t(k, 64, 64, 1100, 70, 'Three things to take with you', 60, 1, 'P', 'ink', { title: true }), ...['The first thing', 'The second thing', 'The third thing'].flatMap((x, i) => [rule(k, 64, 204 + i * 150, 1152), t(k, 64, 224 + i * 150, 440, 50, x, 36, 1.1, 'P'), t(k, 560, 228 + i * 150, 656, 90, 'Say in one sentence what somebody\ncan do with it on Monday.', 26, 1.36, 500)])] },
    { ground: k.hex('sky'), boxes: [t(k, 64, 72, 1150, 480, 'Never let\na worker grade\nits own homework.', 124, 0.98, 'P', 'ink', { title: true }), t(k, 64, 610, 700, 40, 'From The Agentic Org Chart', 24, 1.3, 600)] },
    { ground: k.hex('ink'), boxes: [t(k, 64, 72, 1150, 130, '$9M to $61M', 124, 0.92, 'P', 'white', { title: true }), ...Array.from({ length: 9 }, (_, i) => ({ ...flat(k, 64 + i * 18, 252, 18, 40, 'white'), points: [[7.3, 0], [18, 0], [10.7, 40], [0, 40]] })).map((b, i) => ({ ...b, x: 64 + i * 18 })), ...Array.from({ length: 61 }, (_, i) => ({ ...flat(k, 64 + i * 18, 308, 18, 40, 'sky'), points: [[7.3, 0], [18, 0], [10.7, 40], [0, 40]] })), t(k, 64, 420, 760, 90, 'One bar for each million. Digital revenue at a broadcaster,\nup 7x in three years.', 28, 1.36, 500, 'white')] },
    { ground: k.hex('sky'), boxes: [photo(k, 'headshot', 720, 0, 560, 720, { at: [0.5, 0] }), t(k, 64, 72, 600, 210, 'One idea\nbeside one\nphotograph', 68, 0.98, 'P', 'ink', { title: true }), t(k, 64, 340, 540, 200, 'Two or three sentences at most. The photograph keeps its cut when you swap it: select it, then choose Change Picture.', 28, 1.36, 500)] },
    { ground: k.hex('sky'), boxes: [t(k, 64, 72, 900, 130, 'Get in touch.', 124, 0.92, 'P', 'ink', { title: true }), ...[['Email me directly', 'krish@mindmake.co'], ['See the talks', 'krishraja.com/ai-keynote-speaker'], ['Read what I publish', 'makeyourmindup.ai']].flatMap(([a, b], i) => [rule(k, 64, 330 + i * 108, 1152), t(k, 64, 352 + i * 108, 520, 48, a, 36, 1.1, 'P'), t(k, 620, 354 + i * 108, 596, 48, b, 28, 1.3, 500)])] },
  ] }),
  'speaker-one-sheet': (k) => ({ width: 794, height: 1123, slides: [{ ground: k.hex('white'), boxes: [
    flat(k, 0, 0, 794, 400, 'sky'), photo(k, 'portrait', 380, 0, 414, 400, { at: [0.5, 0.1] }),
    t(k, 48, 44, 380, 170, 'Krish\nRaja', 92, 0.9, 'P', 'ink', { title: true }), t(k, 48, 244, 290, 60, 'AI-Native Commercial\nStrategy Leader', 21, 1.3, 700), t(k, 48, 312, 290, 50, 'AI keynote speaker for leaders', 18, 1.36, 500),
    t(k, 48, 436, 698, 130, bio(k, 'Speaker'), 17, 1.44, 500),
    t(k, 48, 578, 698, 40, 'Talks for your audience', 32, 1.05, 'P'),
    ...TALKS.flatMap(([a, b], i) => [rule(k, 48, 632 + i * 98, 698), t(k, 48, 646 + i * 98, 250, 70, a, 24, 1.08, 'P'), t(k, 322, 647 + i * 98, 424, 76, b, 16, 1.4, 500)]),
    flat(k, 0, 940, 794, 183, 'ink'), t(k, 48, 978, 330, 100, 'Who will be\nin the room?', 38, 1, 'P', 'white', { fill: k.hex('ink') }), t(k, 396, 974, 350, 80, 'Send the event, the date and what you want your audience to take away.', 17, 1.4, 500, 'white', { fill: k.hex('ink') }), t(k, 396, 1048, 350, 30, 'krish@mindmake.co', 20, 1.3, 700, 'white', { fill: k.hex('ink') }), t(k, 396, 1074, 350, 30, 'krishraja.com/ai-keynote-speaker', 17, 1.3, 500, 'white', { fill: k.hex('ink') })] }] }),
  'intro-slide': (k) => ({ width: 1600, height: 900, slides: [{ ground: k.hex('sky'), boxes: [photo(k, 'portrait', 740, 0, 860, 900), t(k, 80, 96, 720, 360, 'Krish\nRaja', 190, 0.88, 'P', 'ink', { title: true }), t(k, 80, 500, 560, 100, 'AI-Native Commercial\nStrategy Leader', 38, 1.24, 700), t(k, 80, 770, 560, 50, 'krishraja.com', 30, 1.3, 500)] }] }),
  'linkedin-post-1080x1350': (k) => ({ width: 1080, height: 1350, slides: [{ ground: k.hex('sky'), boxes: [t(k, 64, 64, 950, 390, 'The\nAgentic\nOrg Chart', 142, 0.9, 'P', 'ink', { title: true }), t(k, 64, 488, 860, 120, 'Who briefs an AI agent, who checks its work\nand who answers when it gets something wrong?', 36, 1.3, 600), photo(k, 'portrait', 250, 650, 830, 700, { at: [0.5, 0.05] }), t(k, 64, 1130, 210, 90, 'Krish\nRaja', 44, 0.95, 'P'), t(k, 64, 1236, 190, 60, 'The event\nand the date', 24, 1.25, 600)] }] }),
  'linkedin-personal-banner-1584x396': (k) => ({ width: 1584, height: 396, slides: [{ ground: k.hex('sky'), boxes: [photo(k, 'white-chair', 1100, 0, 484, 396, { at: [0.64, 1] }), t(k, 600, 108, 500, 130, 'AI keynote speaker\nfor leaders.', 54, 1, 'P', 'ink', { title: true }), t(k, 600, 242, 460, 40, 'krishraja.com', 28, 1.3, 600)] }] }),
}
const drawn = (k, name) => k.slidePages(slides[name](k))[0].replace(/<section class="page" style="/, '<div style="position:absolute;inset:0;').replace(/<\/section>$/, '</div>')
const art = {
  // The ring of sky is the site's own icon disc, and it keeps the photograph inside its own 1024 pixels.
  'profile-picture-1080': (k) => `<div style="position:absolute;inset:0;background:${k.hex('sky')}"></div><img src="${k.pictures[0].url}" alt="" style="position:absolute;left:46px;top:46px;width:988px;height:988px;border-radius:50%;object-fit:cover">`,
  'linkedin-personal-banner-1584x396': (k) => drawn(k, 'linkedin-personal-banner-1584x396'),
  'x-header-1500x500': (k) => `<div style="position:absolute;inset:0;background:${k.hex('sky')}"></div><div style="position:absolute;right:0;top:0;width:470px;height:500px;background:${k.hex('ink')};${clip(500)}"></div>
    <div style="position:absolute;left:440px;top:186px;font:800 88px/.92 'Piazzolla';letter-spacing:-.02em;word-spacing:.08em;white-space:nowrap;color:${k.hex('ink')}">Your AI<br>Chief of Staff.</div>
    <div style="position:absolute;left:1190px;top:202px;font:700 30px/1.3 'Sofia Sans';color:${k.hex('white')}">AI keynote speaker<br>for leaders<br><span style="font-weight:500">krishraja.com</span></div>`,
  'email-banner-1040x160': (k) => `<div style="position:absolute;inset:0;background:${k.hex('sky')}"></div><div style="position:absolute;right:0;top:0;width:380px;height:160px;background:${k.hex('ink')};${clip(160)}"></div>
    <div style="position:absolute;left:32px;top:34px;font:800 46px/1 'Piazzolla';word-spacing:.06em;white-space:nowrap;color:${k.hex('ink')}">AI keynote speaker<br>for leaders.</div><div style="position:absolute;right:48px;top:60px;font:700 30px/1.3 'Sofia Sans';color:${k.hex('white')}">krishraja.com</div>`,
}

const email = {
  signature: (k) => `<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;color:${k.hex('ink')};font-family:'Sofia Sans',Arial,sans-serif;font-size:16px;line-height:23px;font-weight:500"><tr><td style="font-family:Piazzolla,Georgia,serif;font-weight:800;font-size:28px;line-height:32px;padding:0 0 6px">Krish Raja</td></tr><tr><td style="font-weight:700">AI-Native Commercial Strategy Leader</td></tr><tr><td style="padding:2px 0 0"><a href="https://www.krishraja.com/ai-keynote-speaker" style="color:${k.hex('ink')};text-decoration:underline">krishraja.com/ai-keynote-speaker</a></td></tr><tr><td><a href="mailto:krish@mindmake.co" style="color:${k.hex('ink')};text-decoration:underline">krish@mindmake.co</a></td></tr></table>`,
}

/** The builder's crop sheet sets its notes in the headline font. Here they are reading, so they take the reading face. */
const crop = () => ".crop .head{font-family:var(--font-display);font-weight:800;text-wrap:balance}.crop .say span,.crop p{font:500 21px/1.36 var(--font-body)!important}.crop .say b{font-weight:700!important}.crop .row{border-top-width:2px!important}.crop .head{border:0!important}"

export default { page, css, small, book, art, slides, email, crop }
