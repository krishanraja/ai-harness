// Control Centre's own pages. The book is laid out the way the app is on a computer: a column of plain words at the left with the open
// chapter in solid cobalt, one very large sentence, then rows parted by lines. Black and paper take turns, as they do in the app.
const page = { width: 1440, height: 900 }
const CHAPTERS = ['Start', 'Logo', 'Colour', 'Type', 'Shape', 'Pictures', 'Pieces', 'Email', 'Rules']
const css = () => `
.page{background:var(--ground);font:400 17px/1.42 var(--font-text);letter-spacing:-.004em;font-feature-settings:'tnum' 1}
.g{position:absolute;inset:0;background:var(--ground);color:var(--ink)}
.side{position:absolute;left:0;top:0;bottom:0;width:268px;padding:40px 0 0 32px}
.side img{width:58px}.side ol{list-style:none;margin-top:44px}.side li{font-size:24px;line-height:42px;letter-spacing:-.02em;padding-left:0}
.side li.now{background:var(--cobalt);color:var(--on-cobalt);font-weight:800;margin-left:-12px;padding-left:12px;width:236px}
.side .made{position:absolute;left:32px;bottom:36px;font-size:15px;line-height:1.4;color:var(--ink-muted)}
.main{position:absolute;left:300px;right:32px;top:36px;bottom:36px}
.at{position:absolute}
h1{font-weight:600;letter-spacing:-.04em;line-height:1;text-wrap:balance}
h2{font-weight:600;font-size:22px;line-height:1.14;letter-spacing:-.02em}
h3{font-weight:600;font-size:18px;line-height:1.3}
b{font-weight:600}.x{font-weight:800}.q{color:var(--ink-muted)}.f{font-size:15px;line-height:1.38}
p,li{text-wrap:pretty}.rows p,.rows span,.sec p{text-wrap:balance}
.sec{border-top:2px solid var(--ink);padding-top:14px}
.rows>*{border-top:1px solid var(--rule);padding:10px 0}.rows>*:first-child{border-top:0}
.sec>.rows{margin-top:6px}
.cols{display:grid;column-gap:32px}
.block{background:var(--cobalt);color:var(--on-cobalt)}
.b{display:inline-flex;align-items:center;font-weight:600;white-space:nowrap}
.slant{display:inline-block;width:8px;height:10px;background:var(--ink);transform:skewX(-11deg);margin-right:12px;flex:none}
img{max-width:none}`

const day = (d) => `${Number(d.slice(8))} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`
/** One page: which chapter is open, on which ground, the sentence it leads with and the size that sentence takes. */
const sheet = (k, now, title, size, body, { paper = false } = {}) => `<div class="g" ${paper ? 'data-theme="paper"' : ''}>
  <div class="side">${k.mark('mark', paper ? 'on-light' : 'on-dark')}<ol>${CHAPTERS.map((c) => `<li${c === now ? ' class="now"' : ''}>${c}</li>`).join('')}</ol><p class="made">Control Centre<br>Brand book<br>${day(k.date)}</p></div>
  <div class="main">${title ? `<h1 style="font-size:${size}px;max-width:1080px">${title}</h1>` : ''}${body}</div></div>`
const rows = (k, list, cls = 'f') => `<div class="rows ${cls}">${list.map((w) => `<p>${k.esc(w)}</p>`).join('')}</div>`
const sec = (title, inside, style = '') => `<div class="sec" style="${style}"><h3>${title}</h3>${inside}</div>`
const box = (x, y, w, inside, style = '') => `<div class="at" style="left:${x}px;top:${y}px;width:${w}px;${style}">${inside}</div>`
const press = (words, { kind = 'main', h = 44, w } = {}) => `<span class="b" style="height:${h}px;padding:0 ${h > 48 ? 24 : 16}px;font-size:${h > 48 ? 18 : 16}px;${w ? `width:${w}px;` : ''}${{ main: 'background:var(--cobalt);color:var(--on-cobalt)', line: 'border:1px solid var(--ink-muted)', turned: 'background:var(--on-cobalt);color:var(--turned)', plain: 'padding:0;font-weight:400' }[kind]}">${words}</span>`
const meter = (n, of = 5) => `<span style="display:inline-flex;gap:4px">${Array.from({ length: of }, (_, i) => `<i style="width:19px;height:16px;transform:skewX(-11deg);background:var(--${i < n ? 'cobalt' : 'empty'})"></i>`).join('')}</span>`
const small = () => Object.fromEntries(['home', 'pipeline', 'content', 'engines'].flatMap((p) => ['black', 'paper'].flatMap((g) => [[`${p}-desk-${g}`, { width: 1080, on: g === 'black' ? '#0b0d12' : '#f6f6f4' }], [`${p}-phone-${g}`, { width: 420, on: g === 'black' ? '#0b0d12' : '#f6f6f4' }]])).concat([['share-card', { width: 800, on: '#0b0d12' }]]))
const pic = (k, name, w, cap) => { const p = k.pictures.find((x) => x.name === name); return `<img src="${k.small(name)}" alt="${k.esc(p.alt)}" style="width:${w}px;border:1px solid var(--ink-muted)">${cap ? `<p class="f" style="margin-top:10px">${cap}</p>` : ''}` }

const book = {
  cover: (k) => [
    `<div class="g">${box(72, 92, 1296, k.mark('logo', 'on-dark', 'style="width:1010px"'))}
      <div class="at block" style="left:0;right:0;bottom:0;height:428px;padding:44px 72px"><p style="font-size:22px;font-weight:800">Brand book</p><h1 style="font-size:80px;margin-top:18px;line-height:.99">Say what to do next.<br>Say it large.</h1>
      <p style="position:absolute;left:72px;bottom:44px;font-size:18px">Black or paper, one cobalt, one typeface. Made ${day(k.date)}.</p></div></div>`,
    sheet(k, 'Start', 'A tool that leads<br>with one sentence.', 80, `
      ${box(0, 206, 700, `<p style="font-size:26px;line-height:1.36;letter-spacing:-.01em">${k.esc(k.is)}</p>`)}
      ${box(780, 206, 328, sec('Is this look live?', `<p class="f" style="margin-top:8px">${k.esc(k.look.line ?? k.recipe.look.line)}</p>`))}
      ${box(0, 436, 1108, `<div class="cols" style="grid-template-columns:338px 1fr">${sec('Who it is for', rows(k, k.words.who))}${sec('How it speaks', `<div class="cols f" style="grid-template-columns:1fr 1fr;margin-top:6px">${[k.words.voice.slice(0, 4), k.words.voice.slice(4)].map((l) => rows(k, l)).join('')}</div>`)}</div>`)}`, { paper: true }),
  ],
  logo: (k) => {
    const [logo, mark] = ['logo', 'mark'].map((t) => k.marks.find((m) => m.thing === t)), L = k.words.logo
    return [
      sheet(k, 'Logo', '', 0, `<div class="at" style="left:0;top:-36px;right:-32px;height:396px;background:var(--ground)">${box(0, 104, 1000, k.mark('logo', 'on-dark', 'style="width:930px"'))}${box(0, 326, 900, '<p class="f">The logo on black. Live.</p>')}</div>
        <div class="at" data-theme="paper" style="left:-32px;top:324px;right:-32px;bottom:-36px;background:var(--ground);color:var(--ink)">${box(32, 48, 560, k.mark('logo', 'on-light', 'style="width:520px"'))}${box(32, 176, 520, '<p class="f">The logo on paper. Proposed.</p>')}
        ${box(640, 40, 500, rows(k, [L[0], L[1], L[2], L[3]]))}${box(32, 330, 1108, `<div class="cols" style="grid-template-columns:1fr 1fr 1fr">${sec('Clear space', `<p class="f" style="margin-top:6px">${k.esc(logo.clearSpace.text)}</p>`)}${sec('The least size', `<p class="f" style="margin-top:6px">${k.esc(logo.smallest.text)}</p>`)}${sec('Never', `<p class="f" style="margin-top:6px">${k.esc(L[5])}</p>`)}</div>`)}</div>`),
      sheet(k, 'Logo', 'Four blocks, one colour.', 64, `
        ${box(0, 110, 500, `<div style="display:inline-block;outline:1px dashed var(--ink-muted);padding:66px;line-height:0">${k.mark('mark', 'on-dark', 'style="width:278px"')}</div><p class="f" style="margin-top:14px">The dashed line is the clear space. ${k.esc(mark.clearSpace.text)}</p>`)}
        ${box(570, 110, 538, `${sec('At its real sizes', `<div style="display:flex;align-items:end;gap:34px;margin-top:20px">${[96, 58, 40, 24].map((s) => `<div>${k.mark('mark', 'on-dark', `style="width:${s}px"`)}<p class="f" style="margin-top:8px">${s}px</p></div>`).join('')}</div><p class="f" style="margin-top:14px">${k.esc(mark.smallest.text)}</p>`)}
          <div style="margin-top:26px">${sec('In one plain colour, both proposed', `<div style="display:flex;margin-top:14px"><div style="background:#ffffff;padding:26px 34px">${k.mark('logo', 'black', 'style="width:200px"')}</div><div style="background:#000000;outline:1px solid var(--rule);padding:26px 34px">${k.mark('logo', 'white', 'style="width:200px"')}</div></div>`)}</div>`)}
        ${box(0, 636, 1108, sec('The icon files', `<div style="display:flex;align-items:end;gap:28px;margin-top:16px">${['icon-192.png', 'icon-maskable-512.png', 'favicon-48.png', 'favicon-32.png', 'favicon-16.png'].map((n, i) => { const w = [96, 96, 48, 32, 16][i], ic = k.icons.find((x) => x.name === n); return `<div><img src="${ic.url}" alt="${n}" style="width:${w}px;height:${w}px"><p class="f" style="margin-top:8px">${n}</p></div>` }).join('')}<p class="f q" style="flex:1;align-self:center">Exact copies of the files the app uses. The home screen icons are black to the edge, because a phone cuts the corners itself. The small ones are deep cobalt on a clear ground.</p></div>`))}`),
    ]
  },
  colours: (k) => k.themes.map((t, i) => sheet(k, 'Colour', i ? 'The same jobs, on paper.' : 'One cobalt. It means go.', 64, `
      ${box(0, 92, 1108, `<p style="font-size:18px;line-height:1.4;max-width:900px">${k.esc(i ? k.words.colour[0] : k.words.colour[1])}</p>`)}
      ${box(0, 176, 1108, `<div class="cols" style="grid-template-columns:1fr 1fr;border-top:2px solid var(--ink)">${[k.colours.slice(0, 6), k.colours.slice(6)].map((l) => `<div class="rows">${l.map((c) => { const v = c.themes.find((x) => x.id === t.id) ?? c.themes[0]
        return `<div style="display:grid;grid-template-columns:86px 1fr;gap:18px;min-height:96px"><i style="background:${v.hex};border:1px solid var(--ink-muted);height:66px"></i><div class="f"><p><b>${c.name}</b> ${v.hex} <span class="q">RGB ${v.rgb}</span></p><p>${k.esc(c.usage)}</p></div></div>` }).join('')}</div>`).join('')}</div>`)}
      ${box(586, 740, 522, `<p class="f" style="border-top:2px solid var(--ink);padding-top:12px">${k.esc(i ? k.words.colour[4] : k.words.colour[2])}</p>`)}`, { paper: i === 1 })),
  type: (k) => {
    const by = (n) => k.styles.find((s) => s.name === n), px = (s) => parseFloat(k.whole ? k.whole(s.fontSize) : s.fontSize)
    const lead = ['lead', 'lead-64', 'lead-56', 'lead-48', 'lead-40', 'lead-33', 'lead-28'].map(by)
    return [
      sheet(k, 'Type', '', 0, `${box(0, -6, 1120, lead.map((s) => `<div style="display:flex;align-items:baseline;gap:28px;border-top:1px solid var(--rule);padding:${s === lead[0] ? 0 : 10}px 0 12px;${s === lead[0] ? 'border:0' : ''}"><p class="f q" style="width:150px;flex:none">${s.name}, ${px(s)}px</p><p style="font-weight:600;font-size:${px(s)}px;line-height:${s.lineHeight};letter-spacing:${s.letterSpacing ?? '-.02em'};white-space:nowrap">Three people to meet.</p></div>`).join(''))}
        ${box(0, 560, 1108, `<div class="cols" style="grid-template-columns:1fr 1fr">${sec('How a headline finds its size', `<p class="f" style="margin-top:6px">${k.esc(k.words.type[3])} On a phone the largest is ${px(k.phones.get('lead') ?? { fontSize: '39px' })}.</p>`)}${sec('One typeface, three weights', `<p class="f" style="margin-top:6px">${k.esc(k.words.type[0])} ${k.esc(k.words.type[1])}</p>`)}</div>`)}
        ${box(0, 728, 1108, `<div class="cols" style="grid-template-columns:1fr 1fr 1fr;font-size:44px;line-height:1;letter-spacing:-.03em"><p style="font-weight:400">Regular</p><p style="font-weight:600">SemiBold</p><p style="font-weight:800">ExtraBold</p></div>`)}`),
      sheet(k, 'Type', 'Small words, never faint.', 64, `
        ${box(0, 104, 1108, `<div class="sec"><div class="rows">${['name', 'place', 'title', 'lede', 'ui', 'body', 'label'].map((n) => { const s = by(n); return `<div style="display:grid;grid-template-columns:170px 400px 1fr;gap:26px;align-items:center;min-height:62px"><p class="f"><b>${n}</b><br><span class="q">${px(s)}px, ${s.fontWeight}</span></p><p style="font-size:${px(s)}px;line-height:${s.lineHeight};font-weight:${s.fontWeight};letter-spacing:${s.letterSpacing ?? 0};white-space:nowrap">${{ name: 'Rachel Kemp', place: 'Pipeline', title: 'Search and commands', lede: 'Write to Rachel Kemp today', ui: 'Switch to light colours', body: 'Nothing was changed. Try again in a minute.', label: 'Read 12 minutes ago' }[n]}</p><p class="f">${k.esc(s.usage)}</p></div>` }).join('')}</div></div>`)}
        ${box(0, 700, 1108, `<div class="cols" style="grid-template-columns:1fr 1fr">${sec('Figures', `<p class="f" style="margin-top:6px">${k.esc(k.words.type[2])} ${k.esc(k.words.type[4])}</p>`)}${sec('Very small screens', `<p class="f" style="margin-top:6px">${k.esc(k.words.type[5])}</p>`)}</div>`)}`, { paper: true }),
    ]
  },
  shape: (k) => sheet(k, 'Shape', 'Rules, and no cards.', 64, `
      ${box(0, 112, 560, `<div class="sec"><h2>Waiting on you</h2><div style="margin-top:8px">${[['Answer two questions about the offer', 'Asked this morning', 'Today', 'ink'], ['Send the note to Owen Pritchard', 'It was due on Friday', '<span class="x" style="color:var(--late)">Late</span>', 'late'], ['Choose a title for Wednesday', 'Three to choose from', 'Tomorrow', 'ink']].map(([a, b, c, d]) => `<div style="border-top:1px solid var(--rule);padding:12px 0;display:flex;align-items:baseline"><i class="slant" style="background:var(--${d})"></i><div style="flex:1"><p style="font-size:16px;font-weight:600">${a}</p><p style="font-size:14px" class="q">${b}</p></div><p style="font-size:14px">${c}</p></div>`).join('')}</div></div>
        <p class="f q" style="margin-top:18px">A section, at the size the app draws it. The names are invented.</p>`)}
      ${box(620, 112, 488, `<div class="rows f" style="border-top:2px solid var(--ink)">${k.words.layout.map((w) => `<p>${k.esc(w)}</p>`).join('')}</div>`)}
      ${box(0, 500, 1108, sec('The spaces', `<div class="cols f" style="grid-template-columns:1fr 1fr;margin-top:6px">${[k.spacing.filter((s) => !/-phone$/.test(s.name)).slice(0, 4), k.spacing.filter((s) => !/-phone$/.test(s.name)).slice(4)].map((l) => `<div class="rows">${l.map((s) => `<div style="display:grid;grid-template-columns:200px 60px 1fr;gap:12px"><b>${s.name}</b><span>${s.value}</span><span>${k.esc(s.usage)}</span></div>`).join('')}</div>`).join('')}</div><p class="f" style="margin-top:14px">On a phone the space at each side of a page is ${k.phones.get('page-side')}, and the main button in the cobalt block is 50px tall and fills its row.</p>`))}`),
  pieces: (k) => sheet(k, 'Pieces', '', 0, `
      <div class="at block" style="left:-32px;right:-32px;top:-36px;height:350px;padding:36px 32px;--turned:var(--ink)"><p style="font-size:18px;font-weight:800">Next</p><h1 style="font-size:64px;margin-top:10px;max-width:960px">Three people to meet. Start with Rachel Kemp.</h1><div style="margin-top:28px;display:flex;align-items:center;gap:28px">${press('Open her page', { kind: 'turned', h: 52 })}<span style="font-size:16px;text-decoration:underline;text-underline-offset:4px">Why this comes first</span></div></div>
      ${box(0, 344, 520, `${sec('Buttons and a link', `<div style="display:flex;gap:16px;align-items:center;margin-top:16px">${press('Save the words')}${press('Read it first', { kind: 'line' })}${press('Not now', { kind: 'plain' })}</div><p style="margin-top:16px;font-size:16px">The words are ready. <span style="text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:4px;text-decoration-color:var(--ink-muted)">Read them</span></p>`)}
        <div style="margin-top:24px">${sec('Tabs and filters', `<div style="display:flex;gap:24px;font-size:22px;margin-top:10px;letter-spacing:-.01em"><span class="x" style="border-bottom:3px solid var(--cobalt);padding-bottom:4px">To meet</span><span>Meetings</span><span>Deals</span></div><div style="display:flex;gap:6px;margin-top:18px;font-size:16px"><span class="b" style="background:var(--picked);color:var(--on-picked);height:40px;padding:0 12px">All</span><span class="b" style="font-weight:400;border:1px solid var(--ink-muted);height:40px;padding:0 12px">Guests</span><span class="b" style="font-weight:400;border:1px solid var(--ink-muted);height:40px;padding:0 12px">Events</span></div>`)}</div>`)}
      ${box(588, 344, 520, `${sec('A meter and a slider', `<div style="display:flex;align-items:center;gap:20px;margin-top:16px">${meter(3)}<span style="font-size:16px">3 of 5 this week</span></div><div style="margin-top:20px;display:flex;justify-content:space-between;font-size:16px"><b>Good news</b><span>60%</span></div><div style="position:relative;height:24px;margin-top:8px"><i style="position:absolute;left:0;right:0;top:9px;height:6px;background:var(--empty)"></i><i style="position:absolute;left:0;width:60%;top:9px;height:6px;background:var(--cobalt)"></i><i style="position:absolute;left:calc(60% - 8px);top:0;width:17px;height:24px;background:var(--ink);clip-path:polygon(28% 0,100% 0,72% 100%,0 100%)"></i></div>`)}
        <div style="margin-top:24px">${sec('When something could not be read', `<p style="margin-top:8px;font-size:22px;font-weight:600;letter-spacing:-.02em">The week could not be loaded.</p><p style="font-size:16px;margin:4px 0 14px">Nothing was changed. Try again in a minute.</p>${press('Try again')}`)}</div>`)}
      ${box(0, 708, 1108, `<div class="cols f" style="grid-template-columns:1fr 1fr;border-top:2px solid var(--ink);padding-top:12px"><p>${k.esc(k.words.components[1])}</p><p>${k.esc(k.words.components[3])}</p></div>`)}`),
  pictures: (k) => [
    sheet(k, 'Pictures', 'Home leads with one thing.', 64, `${box(0, 104, 840, pic(k, 'home-desk-black', 826, 'Home on a computer, on black.'))}${box(870, 104, 240, pic(k, 'home-phone-black', 236, 'Home on a phone, on black.'))}${box(0, 710, 1108, `<div class="cols f" style="grid-template-columns:1fr 1fr;border-top:2px solid var(--ink);padding-top:12px"><p>${k.esc(k.words.pictures[0])}</p><p>${k.esc(k.words.pictures[1])}</p></div>`)}`),
    sheet(k, 'Pictures', 'The same app, on paper.', 64, `<div class="at cols" style="left:0;top:104px;width:1108px;grid-template-columns:540px 540px;column-gap:28px;row-gap:16px">${[['pipeline', 'Pipeline: one person at a time.'], ['content', 'Content: a week of posts.'], ['engines', 'Engines: a row for each product.'], ['home', 'Home: the next thing to do.']].map(([p, c]) => `<div style="height:362px;overflow:hidden">${pic(k, `${p}-desk-paper`, 512, c)}</div>`).join('')}</div>`, { paper: true }),
    sheet(k, 'Pictures', 'A phone does the same job.', 64, `<div class="at" style="left:0;top:110px;display:flex;gap:36px">${[['pipeline', 'black'], ['content', 'black'], ['engines', 'paper'], ['pipeline', 'paper']].map(([p, g]) => `<div>${pic(k, `${p}-phone-${g}`, 246, `${p[0].toUpperCase()}${p.slice(1)}, on ${g}`)}</div>`).join('')}</div><p class="at f" style="left:0;top:706px;width:900px;border-top:2px solid var(--ink);padding-top:12px">Every person, company and figure in these pictures is invented.</p>`),
  ],
  email: (k) => sheet(k, 'Email', 'An email, in the same order.', 64, `
      ${box(0, 112, 440, `${sec('How it is built', rows(k, ['White, one column, at most 560 pixels wide.', 'The name, one headline, then one sentence that says what needs doing.', 'Each section opens with a 2 pixel line. Its rows are parted by 1 pixel lines.', 'One solid cobalt button for the first thing to do. The others are outlined.', 'Red words only where something is late.', 'No pictures and no web fonts, because many mail programs block them. The words take the reader’s own system font. Here they are drawn in Chivo.', 'The file is Email/control-centre-daily-email.html. Its words are examples.']))}`)}
      ${box(500, 112, 608, `<div style="background:#ffffff;outline:1px solid var(--rule);width:608px;height:680px;overflow:hidden">${email['daily-email'](k).replace(/^[\s\S]*?<body[^>]*>|<\/body>[\s\S]*$/g, '').replace(/font-family:[^;]*;/g, '')}</div>`)}`, { paper: true }),
  rules: (k) => [
    sheet(k, 'Rules', 'Before you call it done.', 64, `
      ${box(0, 112, 530, sec('Do', rows(k, k.words.do, '')))}${box(578, 112, 530, sec('Never', rows(k, k.words.never, '')))}
      ${box(0, 560, 1108, `<div class="cols" style="grid-template-columns:1fr 1fr 1fr">${sec('Movement', `<p class="f" style="margin-top:6px">${k.esc(k.words.motion.join(' '))}</p>`)}${sec('Not in this kit', `<p class="f" style="margin-top:6px">Channel art, slides, biographies and music. The app is a private tool with no audience and no accounts of its own.</p>`)}${sec('Not in this look', `<p class="f" style="margin-top:6px">The Android app and its Home screen widget wear an older green look. So does the older version of the app. This book does not describe them.</p>`)}</div>`)}`),
  ],
}

const email = {
  // The order, sizes and colours of the emails the app sends, with example words. The list of fonts leaves out one the app's own list names.
  'daily-email': (k) => { const c = (n) => k.hex(n, 'paper'), F = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif", W = '#ffffff'
    const button = (words, main) => { const fill = main ? c('cobalt') : W; return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;border-collapse:separate;margin:0 8px 8px 0;vertical-align:top;"><tr><td bgcolor="${fill}" style="background-color:${fill};border:1px solid ${main ? fill : c('ink-muted')};"><a href="https://controlcenter.krishraja.com/" style="display:inline-block;color:${main ? W : c('ink')};text-decoration:none;font-family:${F};font-weight:600;font-size:15px;line-height:1.2;padding:11px 19px;">${words}</a></td></tr></table>` }
    const row = (title, detail, press = '', late = '') => `<tr><td style="padding:14px 0;border-top:1px solid ${c('rule')};font-family:${F};color:${c('ink')};"><div style="font-size:16px;font-weight:${late ? 400 : 700};line-height:1.35;">${late ? `<span style="font-weight:700;color:${c('late')};">${late}</span> ` : ''}${title}</div><div style="font-size:14px;line-height:1.45;color:${c('ink-muted')};margin-top:3px;">${detail}</div>${press ? `<div style="margin-top:10px;">${press}</div>` : ''}</td></tr>`
    const section = (name, inside) => `<tr><td style="padding:0 0 14px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:2px solid ${c('ink')};border-collapse:separate;"><tr><td style="padding:16px 0 20px;font-family:${F};color:${c('ink')};"><div style="font-size:14px;color:${c('ink-muted')};margin:0 0 8px;">${name}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${inside}</table></td></tr></table></td></tr>`
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Control Centre: the layout of an email, with example words</title></head>
<body style="margin:0;padding:0;background-color:${W};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${W};"><tr><td align="center" style="padding:28px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;text-align:left;">
<tr><td style="padding:0 0 22px;font-family:${F};color:${c('ink')};"><div style="font-size:14px;color:${c('ink-muted')};">Control Centre</div><div style="font-size:30px;line-height:1.1;letter-spacing:-.02em;font-weight:700;margin-top:8px;">Two things to do today.</div><div style="font-size:15px;line-height:1.5;color:${c('ink-muted')};margin-top:10px;">Both take about ten minutes. The first one is late.</div></td></tr>
${section('Do today', row('Send the note to Owen Pritchard.', 'The words are ready to read.', button('Read and send', true) + button('Not today', false), 'Late.') + row('Choose a title for Wednesday’s post.', 'There are three to choose from.', button('Choose a title', true)))}
${section('Coming up', row('A call with Rachel Kemp', 'Thursday at 10:00.'))}
</table></td></tr></table>
</body></html>` },
}

export default { page, css, small, book, art: {}, slides: {}, email }
