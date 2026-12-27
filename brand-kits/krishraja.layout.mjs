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
.hero,.xl{word-spacing:.08em}.ask,.section,.figure,.saying,.row,.heading,.profile-section{word-spacing:.06em}
.xl{font:800 124px/.9 var(--font-display);letter-spacing:-.02em}
strong{font-weight:700}.six{font-weight:600}.q{color:var(--quiet)}
.at{position:absolute}.fill{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.top{position:absolute;left:48px;right:48px;bottom:776px;display:grid;grid-template-columns:1fr 560px;column-gap:60px;align-items:last baseline}
body{counter-reset:leaf}.page{counter-increment:leaf}.no::after{content:counter(leaf)}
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
.three .on{position:absolute;left:48px;right:48px;bottom:84px}
.three .on div{display:flex;justify-content:space-between;border-top:2px solid currentColor;padding:9px 0 10px}
.tone{position:absolute;left:48px;right:48px;top:196px;border-collapse:collapse;width:1344px}
.tone td{border-top:2px solid var(--ink);height:66px;padding:0 20px 0 0;vertical-align:middle;line-height:1.3}
.tone i{display:block;width:112px;height:46px;border:1px solid var(--line)}
.tiles{position:absolute;left:48px;right:48px;bottom:84px;display:grid;grid-template-columns:372px repeat(4,1fr);column-gap:0}
.tiles>div+div{padding:12px 14px 13px;color:var(--ink);font-size:17px;line-height:1.36}
.grounds{position:absolute;left:0;right:0;top:216px;bottom:0;display:grid;grid-template-columns:repeat(4,1fr)}
.grounds>div{padding:40px 40px 0 48px;position:relative}
.btn{display:inline-flex;align-items:center;justify-content:center;height:60px;padding:0 24px;background:var(--ink);color:var(--white);font:700 20px/1 var(--font-body);white-space:nowrap}
.btn.w{background:var(--white);color:var(--ink)}
.ringed{outline:3px solid var(--ink);outline-offset:3px}.on-ink .ringed{outline-color:var(--sky)}
.lk{font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}

.sizes{position:absolute;left:48px;right:48px}
.sizes>div{display:grid;column-gap:32px;border-top:2px solid var(--ink);align-items:start}
.sizes .say b{font-weight:700;margin-right:6px}.sizes .say p{text-wrap:pretty}
.cols>div{grid-template-columns:560px 348px 1fr;padding:17px 0 20px}
.snug>div{grid-template-columns:544px 368px 1fr;padding:11px 0 11px}.snug .hero:first-child{margin-top:-15px}.mid>div{padding:14px 0 15px}
.band{background:var(--ink);color:var(--white);margin:0 -48px;padding-left:48px!important;padding-right:48px!important}.band .q{color:var(--white)}.band+div{border-top-color:transparent!important}.tight>div{grid-template-columns:440px 340px 1fr;padding:12px 0 13px}
.sizes>div>:not(.say){text-wrap:balance}
.heads{display:grid;column-gap:32px;font-weight:700;position:absolute;left:48px;right:48px}

.guide{position:absolute;background:var(--mist)}
.n{position:absolute;font:700 17px/1 var(--font-body)}
.talks{position:absolute;left:48px;right:48px}
.talks>div{display:grid;grid-template-columns:300px 440px 560px;column-gap:22px;align-items:baseline;border-top:2px solid var(--ink);padding:26px 0 0;height:164px}
.measures{position:absolute;left:48px;right:48px;top:176px;border-collapse:collapse;width:1344px}
.measures td{border-top:2px solid var(--ink);padding:7px 16px 7px 0;height:68px;line-height:1.36;vertical-align:middle}.measures tr:first-child td{height:36px}

.half{position:absolute;top:0;bottom:0;width:720px;padding:64px 56px 0 48px}
.states{display:grid;grid-template-columns:auto 1fr;column-gap:28px;row-gap:22px;align-items:center;margin-top:34px}
.under{position:absolute;border-top:2px solid var(--ink);padding-top:12px;font-size:18px;line-height:1.36}
.frames{position:absolute;left:48px;right:48px;top:196px;display:grid;grid-template-columns:repeat(2,1fr);gap:24px 48px}
.frames>div{height:192px;position:relative}
.mini{position:relative;overflow:hidden}
.sig{position:absolute}
.rl{position:absolute;top:52px}.rl p{font-size:23px;line-height:1.32;padding:18px 0 21px;border-top:2px solid currentColor}
`
/** Where a photograph would stand: a plain head and shoulders, so a page can show the framing while the kit has no photograph. */
const sitter = (attrs, at = 'xMidYMax slice') => `<svg ${attrs} viewBox="0 0 400 400" preserveAspectRatio="${at}" aria-hidden="true"><rect x="-400" y="-400" width="1200" height="1200" fill="var(--behind)"/><path d="M200 78c44 0 72 33 72 82 0 38-15 71-38 87v26c0 10 6 16 17 20l62 22c40 14 60 44 64 85H23c4-41 24-71 64-85l62-22c11-4 17-10 17-20v-26c-23-16-38-49-38-87 0-49 28-82 72-82z" fill="var(--quiet)"/></svg>`
const no = () => '<div class="no"></div>'
/** A measured distance: a thin line with a tick at each end and the number of pixels. */
const gauge = (x, y, n, way, label, side = '') => { const c = 'background:currentColor', i = (l, t, w, h) => `<i style="position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px;${c}"></i>`
  return way === 'x' ? `${i(x, y, n, 1)}${i(x, y - 5, 1, 11)}${i(x + n - 1, y - 5, 1, 11)}${label ? `<span class="n" style="left:${x}px;width:${n < 24 ? 'auto' : `${n}px`};text-align:center;top:${side === 'above' ? y - 26 : y + 12}px">${label}</span>` : ''}` : `${i(x, y, 1, n)}${i(x - 5, y, 11, 1)}${i(x - 5, y + n - 1, 11, 1)}${label ? `<span class="n" style="left:${x + 14}px;top:${y + n / 2 - 8}px">${label}</span>` : ''}` }
/** One page of a template, small. */
const mini = (k, name, n, w) => { const d = k.templates.find((t) => t.name === name).slides, one = k.slidePages({ ...d, slides: [d.slides[n]] })[0], s = w / d.width; return `<div style="width:${w}px;height:${Math.round(d.height * s)}px;outline:1px solid var(--line)">${one.replace('<section class="page" style="', `<div class="mini" style="width:${d.width}px;height:${d.height}px;zoom:${s};`).replace(/<\/section>$/, '</div>')}</div>` }
/** The line of type that opens a profile page. */
const byline = (x, y) => `<p class="at" style="left:${x}px;top:${y}px;font-size:17px;font-weight:600;line-height:1.44;white-space:nowrap"><span style="font-weight:800">Krish Raja</span><span style="margin:0 8px">/</span>Speaking</p>`
const top = (h, p) => `<div class="top"><h1 class="section">${h}</h1><p>${p}</p></div>`
const sized = (k, s, phone) => { const p = phone ? k.phones.get(s.name) ?? s : s; return `font-size:${p.fontSize};line-height:${p.lineHeight};${p.letterSpacing ? `letter-spacing:${p.letterSpacing};` : ''}` }
const px = (v) => `${Math.round(parseFloat(v) * 10) / 10}`

const book = {
  cover: (k) => [
    `<div class="fill on-sky"></div>
     <div class="at on-ink" style="right:0;top:0;width:620px;height:900px;${clip(900)}"></div>
     <h1 class="xl at" style="left:48px;top:76px;font-size:252px">Krish<br>Raja</h1>
     <div class="at" style="left:48px;top:574px;width:640px"><p class="context">The brand book of krishraja.com</p></div>
     <p class="at" style="left:48px;bottom:48px;width:430px;font-size:18px">Each page is 1440 by 900, the size of a laptop window. Every type sample is printed at the size it has on the site.</p>`,
    `${top('What is in the folder.', k.esc(k.is))}
     <div class="folders">${[
      ['00 START HERE.md', 'Which file to use for which job, and what is still waiting for a yes.', ''],
      ['logos', 'The name for a dark, a light and a sky ground, and in one ink. The cut, as a shape.', 'krishraja-name-on-light.svg'],
      ['icons', 'The cartoon in a sky disc, for tabs, phones and very small spaces.', 'icon-192.png'],
      ['colours', 'Every colour, to look at, to copy, or for code.', 'palette.pdf, palette.txt, tokens.css'],
      ['fonts', 'Piazzolla and Sofia Sans, free to use. Install them before you open a template.', 'Piazzolla-ExtraBold.ttf, SofiaSans-Medium.ttf'],
      ['Imagery', 'Who owns the cartoon in the icons. No photograph is here yet, and page 18 says why.', 'RIGHTS.csv'],
      ['Templates', 'A talk, a page for organisers, a slide, a post and a banner, all for PowerPoint.', 'krishraja-speaker-deck.pptx'],
      ['Channel art', 'The share card and two banners for his profiles, with the biographies.', 'bios-and-descriptions.txt'],
      ['Email', 'A signature and the banner under it.', 'krishraja-signature.html'],
      ['manifest.json', 'The list a program reads: every file, its size and where it came from.', ''],
    ].map(([a, b, c]) => `<div><b class="heading">${a}</b><div><p>${b}</p>${c ? `<p class="file">${c}</p>` : ''}</div></div>`).join('')}</div>${no()}`,
    `<div class="fill on-sky"></div><h1 class="ask at" style="left:48px;top:84px;font-size:86px;line-height:1;white-space:nowrap">${k.esc(/\u201c(.+)\u201d/.exec(k.words.voice[0])[1]).replace('does ', '<br>does ').replace('who ', '<br>who ').replace('the call', '<br>the call')}</h1>
     <p class="at" style="left:48px;top:456px;width:560px">He opens with a question the audience already has, in words they would use, with no term to look up.</p>
     <div class="at" style="left:48px;bottom:84px;width:560px"><p class="six">Who it is for</p>${k.words.who.map((t) => `<p style="margin-top:10px">${k.esc(t)}</p>`).join('')}</div>
     <div class="voice">${k.words.voice.slice(1).map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>${no()}`,
  ],
  logo: (k) => {
    const [name, cut] = k.marks, icon = (n) => k.icons.find((i) => i.name === n).url
    const v = name.variants[0], w = 660, h = (w * v.height) / v.width, cap = h * 0.695
    const edge = `width:${w + cap * 2}px;height:${h + cap * 2}px`
    return [
      `<div class="at on-sky" style="left:0;top:0;width:960px;bottom:0"></div><div class="at on-ink" style="right:0;top:0;width:480px;height:450px"></div>
       <h1 class="section at" style="left:48px;top:64px">The name.</h1>
       <div class="at" style="left:${480 - w / 2 - cap}px;top:${430 - h / 2 - cap}px;${edge};border:1px dashed var(--ink)"></div>
       ${k.mark('name', 'on-colour-sky', `class="at" style="left:${480 - w / 2}px;top:${430 - h / 2}px;width:${w}px"`)}
       <div class="at" style="left:48px;bottom:60px;width:392px"><p>${k.esc(name.clearSpace.text)}</p></div>
       <div class="at" style="left:480px;bottom:60px;width:450px"><p>${k.esc(k.words.logo[0])}</p></div>
       ${k.mark('name', 'on-dark', 'class="at" style="left:1020px;top:188px;width:360px"')}${k.mark('name', 'on-light', 'class="at" style="left:1020px;top:638px;width:360px"')}
       <p class="file at" data-over="1" style="left:1020px;top:376px;color:var(--white)">krishraja-name-on-dark.svg</p><p class="file at" style="left:1020px;top:826px">krishraja-name-on-light.svg</p>${no()}`,
      `${top('One rule for small sizes.', k.esc(name.smallest.text))}
       <div class="at rules" style="left:48px;top:196px;width:712px">
         ${[[360, 'Any size you like, above the least'], [160, 'A slide'], [120, 'The least: 120 pixels, or 25 millimetres']].map(([n, t]) => `<div style="display:grid;grid-template-columns:392px 1fr;align-items:center;height:${n === 360 ? 124 : 82}px">${k.mark('name', 'on-light', `style="width:${n}px"`)}<p>${t}</p></div>`).join('')}
         <div style="display:grid;grid-template-columns:392px 1fr;align-items:center;height:124px"><span style="display:flex;gap:24px;align-items:center">${[88, 48, 32, 24].map((n) => `<img src="${icon(n > 60 ? 'icon-512.png' : 'icon-192.png')}" alt="${n === 88 ? 'The icon' : ''}" width="${n}" height="${n}">`).join('')}</span><p>Below that, the icon: 88, 48, 32 and 24 pixels here</p></div>
         <div style="padding-top:18px"><p><strong>What the icon may stand on.</strong> White, mist or ink. Never sky, where its disc disappears.</p>
           <div style="display:grid;grid-template-columns:repeat(4,1fr);margin-top:14px">${[['on-white', 'White', 'outline:1px solid var(--line);outline-offset:-1px'], ['on-mist', 'Mist', ''], ['on-ink', 'Ink', ''], ['on-sky', 'Never sky', '']].map(([c, n, o]) => `<div class="${c}" style="display:flex;align-items:center;gap:14px;height:88px;padding:0 20px;${o}"><img src="${icon('icon-192.png')}" alt="" width="48" height="48"><span${c === 'on-ink' ? ' style="color:var(--white)"' : ''}>${n}</span></div>`).join('')}</div>
           <p style="margin-top:16px">icon-192.png is the file for every size from 17 to 119 pixels. A browser tab takes favicon.ico. The two favicon PNGs are for a website’s code and nothing else.</p></div>
       </div>
       <div class="at" style="left:832px;right:48px;top:196px">${k.words.logo.slice(1, 3).map((t) => `<p style="border-top:2px solid var(--ink);padding:14px 0 20px">${k.esc(t)}</p>`).join('')}
         <div style="border-top:2px solid var(--ink);padding:14px 0 0"><p><strong>Which file.</strong> The end of each name says the ground it is for.</p>
         ${[['krishraja-name-on-dark.svg', 'on ink or a dark picture'], ['krishraja-name-on-light.svg', 'on white or mist'], ['krishraja-name-on-colour-sky.svg', 'on sky'], ['krishraja-name-black.svg', 'one ink, on paper'], ['krishraja-name-white.svg', 'one ink, reversed'], ['krishraja-logos-print.pdf', 'for a printer']].map(([a, b]) => `<p style="display:grid;grid-template-columns:320px 1fr;margin-top:7px;font-size:18px"><span class="six">${a}</span><span>${b}</span></p>`).join('')}
         <p style="margin-top:14px" class="q">Each SVG has a PNG beside it, 2400 pixels wide, for programs that refuse SVG.</p></div></div>${no()}`,
      `${top('Where the name goes.', 'A slide has the logo in one corner. A web page has no logo at its top, only a line of type. Both are drawn at true size.')}
       <div class="at on-ink" style="left:48px;top:196px;width:656px;height:320px">${k.mark('name', 'on-dark', 'class="at" style="right:64px;bottom:48px;width:160px"')}${gauge(432, 222, 160, 'x', '160', 'above')}${gauge(592, 222, 64, 'x', '64', 'above')}${gauge(512, 272, 48, 'y', '48')}</div>
       <div class="at on-sky" style="left:736px;top:196px;width:656px;height:320px">${byline(48, 56)}<div class="profile-title at" style="left:48px;top:104px;width:560px;font-size:76px">AI keynote<br>speaker for<br>leaders.</div>${gauge(0, 304, 48, 'x', '48', 'above')}</div>
       <div class="under" style="left:48px;top:530px;width:656px"><strong>The bottom right of a slide.</strong> ${k.esc(k.words.logo[4])}</div>
       <div class="under" style="left:736px;top:530px;width:656px"><strong>The top of a web page.</strong> ${k.esc(k.words.logo[5])}</div>
       <div class="at" style="left:48px;top:668px">${mini(k, 'speaker-deck', 4, 300)}</div><p class="at" style="left:376px;top:668px;width:320px;font-size:18px"><strong>A whole slide.</strong> Slides 2, 3, 4, 5 and 7 of <span style="white-space:nowrap">krishraja-speaker-deck.pptx</span> have it in place already.</p>
       <div class="at" style="left:736px;top:690px;width:390px;height:146px;background:var(--sky)">${byline(16, 14)}<div class="profile-title at" style="left:16px;top:52px;font-size:44px;white-space:nowrap">AI keynote<br>speaker</div></div><p class="at" style="left:1154px;top:690px;width:238px;font-size:18px"><strong>The top of a phone,</strong> at true size: 16 from the edge.</p>${no()}`,
      `<div class="at on-sky" style="left:0;top:0;bottom:0;width:800px"></div>
       <div class="at on-ink" style="left:180px;top:0;width:620px;height:900px;${clip(900)}"></div>
       <div class="at" style="left:180px;top:0;height:900px;border-left:2px dashed var(--ink)"></div>
       <div class="at d" style="left:198px;top:22px;font-size:36px;line-height:1.08">10.3°</div><p class="at" style="left:48px;top:26px;width:120px;font-size:18px;line-height:1.36">900 tall, so the top moves in by 164</p>
       <h1 class="section at" style="left:856px;top:64px">The cut.</h1>
       <div class="at" style="left:856px;right:48px;top:156px">${[...k.words.cut, cut.smallest.text, cut.clearSpace.text].map((t) => `<p style="border-top:2px solid var(--ink);padding:10px 0 11px;font-size:18px;line-height:1.36">${k.esc(t)}</p>`).join('')}
       </div><div class="at" style="left:856px;right:48px;bottom:84px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px">${[['on-colour-sky', 'on-sky', 'Ink on sky'], ['on-light', 'on-white', 'Ink on white, proposed'], ['on-dark', 'on-ink', 'Sky on ink, proposed']].map(([g, c, n]) => `<div><div class="${c}" style="position:relative;height:104px;overflow:hidden${c === 'on-white' ? ';outline:1px solid var(--line);outline-offset:-1px' : ''}">${k.mark('cut', g, 'class="at" style="right:0;top:0;height:100%"')}</div><p style="margin-top:8px;font-size:17px;line-height:1.3">${n}</p></div>`).join('')}</div>${no()}`,
    ]
  },
  colours: (k) => {
    const c = (n) => k.colours.find((x) => x.name === n), t = (n) => c(n).themes[0]
    const block = (n, x, w, cls) => `<div class="three ${cls}" style="left:${x}px;width:${w}px"><h2>${n[0].toUpperCase()}${n.slice(1)}</h2><p class="hex" style="margin-top:24px">${t(n).hex}</p><p>RGB ${t(n).rgb}</p><p style="margin-top:22px">${k.esc(c(n).usage)}</p><div class="on"><p class="six" style="margin-bottom:8px">Words on it, and how clearly they read</p>${t(n).sits.slice(0, 3).map((s) => `<div><span>${s.name}</span><span class="six">${k.tenth(s.ratio).toFixed(1)} to 1</span></div>`).join('')}</div></div>`
    const rest = k.colours.filter((x) => !['sky', 'ink', 'white'].includes(x.name))
    return [
      `${block('sky', 0, 560, 'on-sky')}${block('white', 560, 440, '')}${block('ink', 1000, 440, 'on-ink')}<div class="no" data-over="1" style="color:var(--white)"></div>`,
      `${top('Seven more colours.', k.esc(k.words.colour[0]))}<table class="tone" style="top:220px">${rest.map((x) => `<tr><td style="width:144px"><i style="${x.name === 'line-on-ink' ? 'background:linear-gradient(var(--line-on-ink),var(--line-on-ink)) var(--ink)' : `background:${x.themes[0].hex}`}"></i></td><td class="heading" style="width:186px">${x.name}</td><td class="six" style="width:122px">${x.themes[0].hex}</td><td style="width:262px;white-space:nowrap">RGB ${x.themes[0].rgb}${x.themes[0].hex.length > 7 ? ', at 40%' : ''}</td><td>${k.esc(x.usage)}</td></tr>`).join('')}</table>
       ${k.asides.map((a) => `<div class="tiles"><div style="padding-right:28px;font-size:18px;line-height:1.36"><strong>${a.name}.</strong> ${k.esc(a.where)}.</div>${a.colours.map((x) => `<div style="background:${x.hex}"><strong>${x.name}</strong><br>${x.hex}</div>`).join('')}</div>`).join('')}${no()}`,
      `${top('Choose the ground first.', k.esc(k.words.colour[1]))}
       <div class="grounds">${[['sky', 'on-sky', 'Open, and ask on the homepage', 'Get in touch.', 'Ink words, ink rules and an ink button.', 'Get in touch'], ['white', '', 'Read', 'Your choice of engagement.', 'Ink words. Rules between rows are solid ink, 2px thick.', 'Get in touch'], ['ink', 'on-ink', 'Prove, and ask on a profile page', 'Who will be in the room?', 'White words and a white button. The rule is white at 40%, 1px, and the ring is sky.', 'Ask about a keynote'], ['mist', 'on-mist', 'Set aside', 'A short speaker bio', 'An aside, or the inside of a form field. Ink words.', 'Ask about a keynote']].map(([n, cls, job, h, p, b]) => `<div class="${cls}"><p class="six" style="height:58px">${n[0].toUpperCase()}${n.slice(1)}: ${job[0].toLowerCase()}${job.slice(1)}</p><h2 class="row" style="margin-top:16px;height:78px">${h}</h2><p style="margin-top:14px;height:90px">${p}</p><div style="border-top:${n === 'ink' ? '1px solid var(--line-on-ink)' : '2px solid var(--ink)'};margin:18px 0 26px"></div><span class="btn ${n === 'ink' ? 'w' : ''}">${b}</span><p style="margin:34px 0 14px" class="six">With the keyboard on it</p><span class="btn ringed ${n === 'ink' ? 'w' : ''}" style="margin-left:6px">${b}</span></div>`).join('')}</div><div class="no"></div>`,
    ]
  },
  type: (k) => {
    const s = (n) => k.styles.find((x) => x.name === n), P = (n) => k.phones.get(n) ?? s(n)
    const both = (n) => { const a = s(n), b = P(n), g = a.grows; return `<b>${n}</b> ${px(a.fontSize)}px${g?.least ? ` here, and ${px(g.least)} to ${px(g.most)}px as the window grows` : ''}${b.fontSize === a.fontSize ? ', on a phone too' : `. ${px(b.fontSize)}px on a phone`}.` }
    const rest = (n) => { const a = s(n), b = P(n); return `Line height ${a.lineHeight}${b.lineHeight === a.lineHeight ? '' : `, ${b.lineHeight} on a phone`}, weight ${a.fontWeight}${a.wordSpacing ? `, words ${a.wordSpacing.replace(/^0/, '')}` : ''}.` }
    const say = (n, short) => `<div class="say" style="font-size:18px;line-height:1.36"><p>${both(n)}${short ? ` ${rest(n)}</p>` : `</p><p>${rest(n)}</p>`}<p style="margin-top:4px" class="q">${k.esc(s(n).usage)}</p></div>`
    const line = (n, wide, narrow, short) => `<div><div class="${n}">${wide ?? k.esc(s(n).sample)}</div><div class="${n}" style="${sized(k, s(n), true)}">${narrow ?? wide ?? k.esc(s(n).sample)}</div>${say(n, short)}</div>`
    const heads = (y, cols = '560px 348px 1fr') => `<div class="heads" style="top:${y}px;grid-template-columns:${cols}"><span>In a window 1440 wide</span><span>On a phone 390 wide</span><span>Name and use</span></div>`
    const f = k.families
    return [
      `${top(`${f[0].family} says it.`, k.esc(f[0].usage))}
       ${heads(158, '544px 368px 1fr')}<div class="sizes cols snug" style="top:190px">${line('hero', 'Your AI<br>Chief<br>of Staff.')}${line('ask', 'Get in touch.')}${line('section', 'Your choice of<br>engagement.')}</div>${no()}`,
      `${top('On a profile page.', 'The keynote page and the executive profile have a title and section headings of their own. A small heading is the same on every page.')}
       ${heads(158)}<div class="sizes cols mid" style="top:190px">${line('profile-title', 'AI keynote<br>speaker<br>for leaders.')}${['profile-section', 'row', 'heading'].map((n) => line(n)).join('')}</div>${no()}`,
      `${top('Figures and sayings.', 'Both stand in ruled lists: a figure on ink, a saying on white or mist. On a slide, one saying may fill the page, on sky.')}
       ${heads(158)}<div class="sizes cols" style="top:190px">${line('figure', null, null, true).replace('<div>', '<div class="band">')}${line('saying', null, null, true)}</div>
       <h2 class="row at" style="left:48px;top:536px">Open the space between words.</h2><p class="at" style="left:640px;right:48px;top:538px">${k.esc(k.words.type[1].split(' PowerPoint')[0])}</p>
       <div class="at" style="left:48px;right:48px;top:664px;display:grid;grid-template-columns:560px 1fr;column-gap:32px"><div style="border-top:2px solid var(--ink);padding-top:16px"><div class="ask" style="word-spacing:.06em">Get in touch.</div><p style="margin-top:14px"><strong>Right on a page.</strong> The space is .06em wider.</p></div><div style="border-top:2px solid var(--ink);padding-top:16px"><div class="ask q" style="word-spacing:0">Get in touch.</div><p style="margin-top:14px"><strong>Right on a slide.</strong> PowerPoint cannot widen a space, so leave it as the font has it.</p></div></div>${no()}`,
      `${top(`${f[1].family} does the rest.`, k.esc(f[1].usage))}
       ${heads(158, '440px 340px 1fr')}<div class="sizes tight" style="top:190px">${['lead', 'context', 'reading', 'button', 'tab', 'small'].map((n) => line(n, null, null, true)).join('')}</div>${no()}`,
    ]
  },
  shape: (k) => {
    const v = (n) => k.spacing.find((x) => x.name === n), ph = (n) => k.phones.get(n) || v(n).value
    const talks = [['Business strategy', TALKS[0]], ['Leadership teams', TALKS[1]], ['Creative and product teams', TALKS[2]]]
    return [
      `${gauge(0, 384, 48, 'x', '48')}${gauge(1392, 384, 48, 'x', '48')}${gauge(720, 0, 84, 'y', '84 above what a section holds')}${gauge(720, 816, 84, 'y', '84 below it')}
       <div class="top" style="top:84px;bottom:auto"><h1 class="section">Every edge is square,<br>every list is ruled.</h1><p>${k.esc(k.words.layout[2])}</p></div>
       <div class="talks" style="top:${84 + 120 + 44}px">${talks.map(([a, [b, c]]) => `<div><strong>${a}</strong><h3 class="row">${b}</h3><p>${c}</p></div>`).join('')}</div>
       <p class="at" style="left:48px;bottom:84px;width:700px">${k.esc(k.words.layout[0])}</p>${no()}`,
      `${top('The spaces that matter.', 'Each one is read from the site’s own code. On a phone, up to 767px wide, use the second column.')}
       <table class="measures"><tr style="font-weight:700"><td style="width:300px;border:0">Name</td><td style="width:220px;border:0">Laptop</td><td style="width:264px;border:0">Phone</td><td style="border:0">What it is</td></tr>${k.spacing.filter((x) => !x.name.endsWith('-phone')).map((x) => `<tr><td class="heading">${x.name}</td><td>${x.value}</td><td>${x.name === 'measure' ? 'the full width' : ph(x.name)}</td><td>${k.esc(x.usage)}</td></tr>`).join('')}</table>${no()}`,
      `<div class="half" style="left:0"><h1 class="section">One button.</h1><p style="margin-top:14px;width:560px">${k.esc(k.words.components[0])}</p>
         <div class="states"><span class="btn">Get in touch</span><span>At rest</span><span class="btn" style="background:var(--ink-hover)">Get in touch</span><span>Pointed at</span><span class="btn ringed" style="margin:6px">Get in touch</span><span>Reached by keyboard</span></div>
         <p style="margin-top:40px"><span class="lk">See the Maven session</span></p><p style="margin-top:10px">${k.esc(k.words.components[1])} It is 44px tall to a finger.</p>
         <div style="display:flex;gap:21px;margin-top:34px" class="tab"><span style="font-weight:800;border-bottom:3px solid;padding-bottom:5px">Media</span><span>Immersion</span><span>Sprint</span><span>Ongoing</span></div><p style="margin-top:12px">${k.esc(k.words.layout[3])} The chosen one is heavier and underlined. ${k.esc(k.words.layout[4])}</p></div>
       <div class="half on-ink" style="left:720px"><h2 class="section">On ink, it turns white.</h2><p style="margin-top:14px;width:560px">${k.esc(k.words.components[2])}</p><p style="margin-top:10px;width:590px">${k.esc(k.words.components[3])}</p>
         <div class="states"><span class="btn w">Ask about a keynote</span><span>At rest</span><span class="btn w" style="background:var(--sky)">Ask about a keynote</span><span>Pointed at</span><span class="btn w ringed" style="margin:6px">Ask about a keynote</span><span>Reached by keyboard</span></div>
         <div style="border-top:1px solid var(--line-on-ink);border-bottom:1px solid var(--line-on-ink);margin-top:30px;padding:20px 0 22px;display:grid;grid-template-columns:auto 1fr;column-gap:36px;align-items:center"><span class="figure">$55M P&amp;L</span><span style="display:flex;flex-wrap:wrap;gap:6px 5px">${'<i style="width:9px;height:26px;background:var(--sky);transform:skewX(-10.3deg)"></i>'.repeat(55)}</span></div><p style="margin-top:14px">A figure on ink, with one bar for each unit in it: 55 bars for $55M.</p></div><div class="no" data-over="1" style="color:var(--white)"></div>`,
    ]
  },
  pictures: (k) => {
    const at = [['It opens the homepage, behind the cut'], ['It opens the executive profile, behind the cut'], ['It opens the keynote page, behind the cut']]
    const frame = (x, art, name, words) => `<div class="at on-sky" style="left:${x}px;top:196px;width:420px;height:280px;overflow:hidden">${art}</div><div class="under" style="left:${x}px;top:492px;width:420px"><strong>${name}</strong> ${words}</div>`
    return `${top('No photograph yet.', 'Nobody has recorded who took the three on the site, so this kit leaves them out. Until Krish answers, a panel of ink takes their place. The figures here only show where he stands.')}
      ${frame(48, sitter(`class="at" style="right:0;top:0;width:290px;height:280px;${clip(280)}"`), 'A portrait', 'opens the homepage, behind the cut.')}
      ${frame(510, sitter(`class="at" style="right:0;top:0;width:330px;height:280px;${clip(280)}"`, 'xMaxYMax meet'), 'A headshot or a stage picture', 'opens a profile page the same way.')}
      ${frame(972, sitter('class="at" style="left:90px;top:20px;width:240px;height:240px"'), 'On a slide,', 'a square photograph may stand whole, on sky.')}
      <div class="at" style="left:48px;top:596px;width:430px;font-size:17px;line-height:1.36">${k.words.pictures.map((t, i) => `<p style="${i ? 'margin-top:9px' : ''}">${k.esc(t)}</p>`).join('')}</div>
      <div class="at" style="left:510px;right:48px;top:606px"><p class="six" style="margin-bottom:10px">The three that are waiting</p>${k.held.map((p, i) => `<div style="display:grid;grid-template-columns:190px 170px 1fr;column-gap:20px;border-top:2px solid var(--ink);padding:11px 0 12px;line-height:1.36"><strong>${p.name[0].toUpperCase()}${p.name.slice(1).replace('-', ' ')}</strong><span>${p.width} by ${p.height}</span><span>${at[i][0]}</span></div>`).join('')}</div>${no()}`
  },
  motion: (k) => {
    const word = '<span class="ask" style="position:absolute;left:0;top:44px;white-space:nowrap">Get in touch.</span>'
    const f = (body, t) => `<div style="border-top:1px solid var(--line-on-ink)">${body}<span class="at" style="left:0;top:142px;font-size:18px">${t}</span></div>`
    return `<div class="fill on-ink"><div class="top"><h1 class="section">How a heading arrives.</h1><p>${k.esc(k.words.motion[0])}</p></div>
      <div class="frames">
        ${f('<i class="at" style="left:0;top:38px;width:536px;height:96px;border:1px dashed var(--line-on-ink)"></i>', 'Before you reach it, its room is kept')}${f('<i class="at" style="left:0;top:38px;width:300px;height:96px;background:var(--sky)"></i>', 'A sky bar runs across from the left')}
        ${f('<i class="at" style="left:0;top:38px;width:536px;height:96px;background:var(--sky)"></i>', '0.6 seconds: the bar covers the line')}${f(`${word}`, '1.2 seconds: it has gone on, and the words stay')}</div>
      <div class="at" style="left:48px;right:48px;bottom:84px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:40px">${k.words.motion.slice(1).map((t) => `<p style="border-top:1px solid var(--line-on-ink);padding-top:14px">${k.esc(t)}</p>`).join('')}</div><div class="no"></div></div>`
  },
  channels: (k) => {
    const c = (n) => k.channel.find((x) => x.name.startsWith(n)), file = (n) => `<p class="file q">${c(n).file}</p>`
    return `${top('His channels.', 'Files marked proposed are waiting for Krish to say yes. Show him, and publish nothing until the kit says live.')}
      <img class="at" src="${c('linkedin').url}" alt="The LinkedIn banner" style="left:48px;top:196px;width:792px"><div class="under" style="left:48px;top:408px;width:792px"><strong>LinkedIn banner, proposed.</strong> Every word stays clear of the profile picture.${file('linkedin')}</div>
      <img class="at" src="${c('x-header').url}" alt="The X header" style="left:48px;top:508px;width:792px"><div class="under" style="left:48px;top:786px;width:792px"><strong>X header, proposed.</strong> <span class="file q">${c('x-header').file}</span></div>
      <img class="at" src="${c('share').url}" alt="The share card" style="left:888px;top:196px;width:504px"><div class="under" style="left:888px;top:475px;width:504px"><strong>Share card, live.</strong> A shared link shows it by itself.${file('share')}</div>
      <div class="under" style="left:888px;top:584px;width:504px"><strong>No profile picture yet.</strong> It has to be a photograph of him, so it waits until he says who took the ones on the site.</div>
      <div class="under" style="left:888px;top:688px;width:504px"><strong>The words for each profile</strong> are in one file. The business biography waits for Krish, and the file says so.<p class="file q">bios-and-descriptions.txt</p></div>${no()}`
  },
  speaker: (k) => {
    const deck = k.templates.find((t) => t.name === 'speaker-deck').slides.slides
    return [
      `${top('A talk, ready to edit.', 'Proposed, and waiting for Krish to say yes. Seven slides in krishraja-speaker-deck.pptx, with real words in his own fonts.')}
       <div class="at" style="left:48px;top:196px;display:grid;grid-template-columns:repeat(4,315px);gap:12px 28px">${deck.map((_, i) => `<div${i ? '' : ' style="grid-column:span 2;grid-row:span 2"'}>${mini(k, 'speaker-deck', i, i ? 315 : 658)}<p style="margin-top:6px;font-size:18px">${['Title', 'The question', 'Three points', 'One line', 'A figure', 'A picture', 'The close'][i]}</p></div>`).join('')}<p style="grid-column:span 2;align-self:center">${k.esc(k.words.do[0])} One idea to a slide. If a slide needs more than forty words, make it two. The speaker notes on slides 1 and 6 say how to put a photograph in.</p></div>${no()}`,
      `<div class="at" style="left:48px;top:64px">${mini(k, 'speaker-one-sheet', 0, 520)}</div>
       <div class="at" style="left:640px;top:64px;width:752px"><h1 class="section">One page for an organiser.</h1><p style="margin-top:16px;width:680px"><strong>Proposed.</strong> krishraja-speaker-one-sheet.pptx holds the biography, three talks and one way to ask. Once Krish has said yes, send the PDF beside it as it is.</p></div>
       <div class="at" style="left:640px;top:250px">${mini(k, 'intro-slide', 0, 368)}</div><p class="at" style="left:640px;top:470px;width:368px;font-size:18px;line-height:1.36"><strong>Walk-on slide, proposed.</strong> For the organiser to show while he walks to the stage.<br><span class="file q">krishraja-intro-slide.pptx</span></p>
       <div class="at" style="left:1052px;top:250px">${mini(k, 'linkedin-post-1080x1350', 0, 272)}</div><p class="at" style="left:1052px;top:602px;width:340px;font-size:18px;line-height:1.36"><strong>A post for a talk, proposed.</strong><br><span class="file q">krishraja-linkedin-post-1080x1350.pptx</span></p>
       <div class="at" style="left:640px;top:618px;width:368px;border-top:2px solid var(--ink);padding-top:18px">${email.signature(k)}<p style="margin-top:14px;font-size:18px;line-height:1.36"><strong>Email signature, proposed.</strong><br><span class="file q">krishraja-signature.html</span></p></div>${no()}`,
    ]
  },
  rules: (k) => `<div class="at on-sky" style="left:0;top:0;bottom:0;width:640px"><div class="rl" style="left:48px;width:530px"><h1 class="ask" style="margin-bottom:24px">Do</h1>${k.words.do.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div></div>
    <div class="at on-ink" style="left:640px;top:0;bottom:0;right:0"><div class="rl" style="left:56px;right:48px"><h2 class="ask" style="margin-bottom:24px">Never</h2>${k.words.never.map((t) => `<p style="border-top:1px solid var(--line-on-ink);padding:17px 0 20px">${k.esc(t)}</p>`).join('')}</div></div><div class="no" data-over="1" style="color:var(--white)"></div>`,
}

const face = (k, n) => (n === 'P' ? k.face('Piazzolla', 800) : k.face('Sofia Sans', n))
const t = (k, x, y, w, h, text, size, line, f, colour = 'ink', more = {}) => ({ x, y, w, h, text, size, line, face: face(k, f), colour: k.hex(colour), ...(f === 'P' && size > 70 ? { letters: -0.01 } : {}), ...more })
const flat = (k, x, y, w, h, c, more = {}) => ({ x, y, w, h, fill: k.hex(c), ...more })
/** The one cut on a page: a flat panel of ink that runs to the edges. It is one shape, so a photograph can fill it later and keep the cut. */
const panel = (k, x, y, w, h) => flat(k, x, y, w, h, 'ink', { points: cutEdge(w, h), name: 'The ink panel' })
const rule = (k, x, y, w, c = 'ink', h = 2) => flat(k, x, y, w, h, c)
/** The logo at the foot of a slide 1280 by 720: 160 wide, 64 from the right edge and 48 from the foot. */
const signed = (k, ground) => { const v = k.marks[0].variants.find((x) => x.ground === ground), h = (160 * v.height) / v.width; return { x: 1280 - 64 - 160, y: 720 - 48 - h, w: 160, h, picture: k.picture(`logos/${v.png[0]}`), alt: 'Krish Raja', name: 'Logo' } }
const FILL = 'To use a photograph of Krish, first ask him who took it and whether you may use it. Then select the ink WHAT, choose Shape Format, Shape Fill, Picture, and pick the file. Choose Picture Format, Crop, Fill, so that it is not stretched.'
const PHOTO = `${FILL.replace('WHAT', 'panel')} It keeps the cut.`
const bio = (k, where) => k.recipe.bios.find((b) => b.where.startsWith(where)).text
/** The site has “I still make myself”. The one-sheet speaks of him as “he”, so it says his name. Krish is asked about it in START HERE. */
const HE = (text) => text.replace('I still make myself', 'Krish still makes himself')
/** Each talk in the words of the speaker page (src/content/discovery.ts). */
const TALKS = [['The Autonomous Business', 'Which parts of a business can already run with AI? Follow a piece of work from brief to delivery and see the decisions I still make myself.'], ['The Agentic Org Chart', 'Put an AI agent on an org chart. Who briefs it, who checks its work and who answers when it gets something wrong? The room leaves with a way to draw its own.'], ['Vibe Coding', 'What happens when the person with the idea can build the first version? We look at how a team moves from a brief to working software and where judgement matters most.']]

const BAR = [[7.3, 0], [18, 0], [10.7, 40], [0, 40]]

const slides = {
  'speaker-deck': (k) => ({ width: 1280, height: 720, slides: [
    { ground: k.hex('sky'), notes: PHOTO, boxes: [panel(k, 800, 0, 480, 720), t(k, 64, 72, 800, 400, 'The\nAutonomous\nBusiness', 118, 0.95, 'P', 'ink', { title: true, smaller: [60], name: 'Title' }), t(k, 64, 560, 520, 40, 'Krish Raja', 30, 1.2, 700), t(k, 64, 600, 520, 40, 'The event, the city and the date', 24, 1.3, 500)] },
    { ground: k.hex('white'), boxes: [t(k, 64, 72, 1100, 400, 'Which parts of\na business can already\nrun with AI?', 100, 0.98, 'P', 'ink', { title: true }), t(k, 64, 540, 620, 110, 'Follow a piece of work from brief to delivery\nand see the decisions I still make myself.', 28, 1.36, 500), signed(k, 'on-light')] },
    { ground: k.hex('white'), boxes: [t(k, 64, 64, 1100, 70, 'Three things to take with you', 60, 1, 'P', 'ink', { title: true }), ...['The first thing', 'The second thing', 'The third thing'].flatMap((x, i) => [rule(k, 64, 204 + i * 150, 1152), t(k, 64, 224 + i * 150, 440, 50, x, 36, 1.1, 'P'), t(k, 560, 228 + i * 150, 656, 90, 'Say in one sentence what somebody\ncan do with it on Monday.', 26, 1.36, 500)]), signed(k, 'on-light')] },
    { ground: k.hex('sky'), boxes: [t(k, 64, 72, 1150, 480, 'Never let\na worker grade\nits own homework.', 124, 0.98, 'P', 'ink', { title: true }), t(k, 64, 610, 700, 40, 'From The Agentic Org Chart', 24, 1.3, 600), signed(k, 'on-colour-sky')] },
    { ground: k.hex('ink'), notes: 'One bar for each unit: 9 white bars, then 61 sky bars. To match another figure, open the group, then copy or delete bars until the number is right. Never round, scale or shorten them. For a figure above about 70, leave the bars out.', boxes: [t(k, 64, 72, 1150, 130, '$9M to $61M', 124, 0.92, 'P', 'white', { title: true }), ...Array.from({ length: 9 }, (_, i) => ({ ...flat(k, 64 + i * 18, 252, 18, 40, 'white'), points: BAR, group: 'White bars, $9M', name: `Bar ${i + 1}` })), ...Array.from({ length: 61 }, (_, i) => ({ ...flat(k, 64 + i * 18, 308, 18, 40, 'sky'), points: BAR, group: 'Sky bars, $61M', name: `Bar ${i + 1}` })), t(k, 64, 420, 760, 90, 'One bar for each million. Digital revenue at a broadcaster,\nup 7x in three years.', 28, 1.36, 500, 'white'), signed(k, 'on-dark')] },
    { ground: k.hex('sky'), notes: `${FILL.replace('WHAT', 'square')} Delete the white words.`, boxes: [t(k, 688, 96, 528, 528, 'A square\nphotograph\ngoes here', 44, 1.05, 'P', 'white', { still: true, fill: k.hex('ink'), align: 'center', anchor: 'middle', name: 'The ink square' }), t(k, 64, 72, 600, 210, 'One idea\nbeside one\nphotograph', 68, 0.98, 'P', 'ink', { title: true }), t(k, 64, 340, 540, 200, 'Two or three sentences at most.\nThe speaker notes say how to put\na photograph in.', 28, 1.36, 500)] },
    { ground: k.hex('sky'), boxes: [t(k, 64, 72, 900, 130, 'Get in touch.', 124, 0.92, 'P', 'ink', { title: true }), ...[['Email me directly', 'krish@mindmake.co'], ['See the talks', 'krishraja.com/ai-keynote-speaker'], ['Read what I publish', 'makeyourmindup.ai']].flatMap(([a, b], i) => [rule(k, 64, 330 + i * 108, 1152), t(k, 64, 352 + i * 108, 520, 48, a, 36, 1.1, 'P'), t(k, 620, 354 + i * 108, 596, 48, b, 28, 1.3, 500)]), signed(k, 'on-colour-sky')] },
  ] }),
  'speaker-one-sheet': (k) => ({ width: 794, height: 1123, slides: [{ ground: k.hex('white'), notes: PHOTO, boxes: [
    flat(k, 0, 0, 794, 400, 'sky'), panel(k, 500, 0, 294, 400),
    t(k, 48, 36, 440, 210, 'Krish\nRaja', 116, 0.88, 'P', 'ink', { title: true }), t(k, 48, 270, 420, 60, 'AI-Native Commercial\nStrategy Leader', 21, 1.3, 700), t(k, 48, 334, 420, 30, 'AI keynote speaker for leaders', 18, 1.36, 500),
    t(k, 48, 436, 698, 104, bio(k, 'Speaker'), 17, 1.44, 500),
    t(k, 48, 578, 698, 40, 'Talks for your audience', 32, 1.05, 'P'),
    ...TALKS.flatMap(([a, b], i) => [rule(k, 48, 632 + i * 98, 698), t(k, 48, 646 + i * 98, 230, 70, a, 24, 1.08, 'P'), t(k, 290, 646 + i * 98, 456, 72, HE(b), 17, 1.34, 500)]),
    flat(k, 0, 940, 794, 183, 'ink'), t(k, 48, 978, 330, 100, 'Who will be\nin the room?', 38, 1, 'P', 'white', { on: k.hex('ink') }), t(k, 396, 974, 350, 80, 'Send the event, the date and what you want your audience to take away.', 17, 1.4, 500, 'white', { on: k.hex('ink') }), t(k, 396, 1048, 350, 30, 'krish@mindmake.co', 20, 1.3, 700, 'white', { on: k.hex('ink') }), t(k, 396, 1074, 350, 30, 'krishraja.com/ai-keynote-speaker', 17, 1.3, 500, 'white', { on: k.hex('ink') })] }] }),
  'intro-slide': (k) => ({ width: 1600, height: 900, slides: [{ ground: k.hex('sky'), notes: PHOTO, boxes: [panel(k, 980, 0, 620, 900), t(k, 80, 84, 860, 500, 'Krish\nRaja', 276, 0.86, 'P', 'ink', { title: true }), t(k, 80, 624, 760, 100, 'AI-Native Commercial\nStrategy Leader', 38, 1.24, 700), t(k, 80, 770, 560, 50, 'krishraja.com', 30, 1.3, 500)] }] }),
  'linkedin-post-1080x1350': (k) => ({ width: 1080, height: 1350, slides: [{ ground: k.hex('sky'), notes: PHOTO, boxes: [panel(k, 480, 750, 600, 600), t(k, 64, 60, 960, 476, 'The\nAgentic\nOrg Chart', 142, 0.95, 'P', 'ink', { title: true, smaller: [70], name: 'Title' }), t(k, 64, 562, 952, 150, 'Put an AI agent on an org chart. Who briefs it, who checks its work and who answers when it gets something wrong?', 36, 1.32, 600), t(k, 64, 966, 420, 180, 'Krish\nRaja', 96, 0.9, 'P'), t(k, 64, 1186, 380, 100, 'The event\nand the date', 34, 1.25, 600)] }] }),
  // No photograph: his profile picture will sit on this banner, and every network covers the lower left with it.
  'linkedin-personal-banner-1584x396': (k) => ({ width: 1584, height: 396, slides: [{ ground: k.hex('sky'), boxes: [flat(k, 1310, 0, 274, 396, 'ink', { points: cutEdge(274, 396), name: 'The cut' }), t(k, 660, 76, 680, 160, 'AI keynote speaker\nfor leaders.', 72, 1, 'P', 'ink', { title: true }), t(k, 660, 240, 520, 74, 'krishraja.com', 56, 1.3, 600)] }] }),
}
const drawn = (k, name) => k.slidePages(slides[name](k))[0].replace(/<section class="page" style="/, '<div style="position:absolute;inset:0;').replace(/<\/section>$/, '</div>')
const art = {
  'linkedin-personal-banner-1584x396': (k) => drawn(k, 'linkedin-personal-banner-1584x396'),
  // The same words as the LinkedIn banner, on sky alone: at 390 wide the headline is 22 pixels tall and the address 15.
  'x-header-1500x500': (k) => `<div style="position:absolute;inset:0;background:${k.hex('sky')}"></div><div style="position:absolute;right:0;top:0;width:300px;height:500px;background:${k.hex('ink')};${clip(500)}"></div>
    <div style="position:absolute;left:470px;top:186px;font:800 86px/1 'Piazzolla';letter-spacing:-.02em;word-spacing:.08em;white-space:nowrap;color:${k.hex('ink')}">AI keynote speaker<br>for leaders.</div>
    <div style="position:absolute;left:470px;top:376px;font:600 60px/1.3 'Sofia Sans';color:${k.hex('ink')}">krishraja.com</div>`,
  'email-banner-1040x160': (k) => `<div style="position:absolute;inset:0;background:${k.hex('sky')}"></div><div style="position:absolute;right:0;top:0;width:380px;height:160px;background:${k.hex('ink')};${clip(160)}"></div>
    <div style="position:absolute;left:32px;top:34px;font:800 46px/1 'Piazzolla';word-spacing:.06em;white-space:nowrap;color:${k.hex('ink')}">AI keynote speaker<br>for leaders.</div><div style="position:absolute;right:48px;top:60px;font:700 30px/1.3 'Sofia Sans';color:${k.hex('white')}">krishraja.com</div>`,
}

const email = {
  signature: (k) => `<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;color:${k.hex('ink')};font-family:'Sofia Sans',Arial,sans-serif;font-size:17px;line-height:24px;font-weight:500"><tr><td style="font-family:Piazzolla,Georgia,serif;font-weight:800;font-size:28px;line-height:32px;padding:0 0 6px">Krish Raja</td></tr><tr><td style="font-weight:700">AI-Native Commercial Strategy Leader</td></tr><tr><td style="padding:2px 0 0"><a href="https://www.krishraja.com/ai-keynote-speaker" style="color:${k.hex('ink')};text-decoration:underline">krishraja.com/ai-keynote-speaker</a></td></tr><tr><td><a href="mailto:krish@mindmake.co" style="color:${k.hex('ink')};text-decoration:underline">krish@mindmake.co</a></td></tr></table>`,
}

/** The builder's crop sheet sets its notes in the headline font. Here they are reading, so they take the reading face. */
const crop = () => ".crop .head{font-family:var(--font-display);font-weight:800;text-wrap:balance}.crop .say span,.crop p{font:500 21px/1.36 var(--font-body)!important}.crop .say b{font-weight:700!important}.crop .row{border-top-width:2px!important}.crop .head{border:0!important}"

export default { page, css, book, art, slides, email, crop }
