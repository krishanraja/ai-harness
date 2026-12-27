// Saltmarsh Ferry's own pages: a tide table cut on the flag's diagonal. Only the section names are shared with other brands.
const page = { width: 1120, height: 784 }

const css = (k) => `
.page{background:var(--fog);color:var(--ink);font:400 18px/27px var(--font-body);text-wrap:pretty}
b{font-weight:400}.board td,.two p{text-wrap:balance}
.head{position:absolute;left:56px;top:44px;font:400 34px/38px var(--font-headline)}
.foot{position:absolute;right:56px;bottom:40px;font:400 28px/32px var(--font-headline)}
.big{font:400 88px/86px var(--font-headline);letter-spacing:-.01em}
.quiet{color:var(--slack)}
.cut{background:var(--buoy);color:var(--on-deck)}
.cut::after{content:"";position:absolute;inset:0;background:var(--ink);clip-path:polygon(100% 0,100% 100%,0 100%)}
.cut .cover{position:absolute;left:56px;top:56px;width:520px}
.cut .night{position:absolute;right:56px;bottom:56px;width:128px;z-index:1}
.marks{position:absolute;left:0;top:120px;width:1120px;height:432px;display:grid;grid-template-columns:304px 1fr;grid-template-rows:240px 192px}
.marks div{display:grid;place-items:center}
.marks .flag{width:144px}.marks .name{width:560px}.marks .low{width:320px}
.marks .pair{grid-template-columns:1fr 1fr;place-items:stretch}
.two{position:absolute;left:56px;right:56px;top:592px;display:grid;grid-template-columns:304px 1fr;column-gap:0}
.two p{max-width:23em}
.board{position:absolute;left:56px;right:56px;top:112px;border-collapse:collapse;width:1008px}
.board td{border-top:1px solid var(--tideline);height:62px;padding:0;vertical-align:middle;font-size:16px;line-height:20px}
.board tr:last-child td{border-bottom:1px solid var(--tideline)}
.board .n{width:116px;font:400 22px/24px var(--font-headline)}
.board .s{width:72px}.board .s i{display:block;width:56px;height:46px;border:1px solid var(--tideline)}
.board .v{width:168px}.board .j{width:250px;padding-right:24px}
.board .v b{font-weight:400;display:block}
.sizes span{display:block;width:250px;text-wrap:balance}
.sizes{position:absolute;left:56px;right:56px;top:128px}
.sizes>div{display:grid;grid-template-columns:304px 1fr;border-top:1px solid var(--tideline);padding:16px 0 20px;align-items:baseline}
.steps{position:absolute;left:360px;top:128px;display:flex;align-items:flex-end;gap:8px}
.steps i{display:block;width:48px;background:var(--ink)}
.half{position:absolute;right:0;top:0;width:392px;height:784px;background:var(--buoy);clip-path:polygon(100% 0,100% 100%,0 100%)}
.list{position:absolute;left:56px;top:384px;width:608px}
.list p{border-top:1px solid var(--tideline);padding:12px 0 13px}
.sea{position:absolute;left:0;top:0;width:1120px;height:584px;object-fit:cover;object-position:50% 62%}
.rules{position:absolute;left:56px;right:56px;top:128px;display:grid;grid-template-columns:1fr 1fr;column-gap:56px}
.rules h2{font:400 88px/86px var(--font-headline);letter-spacing:-.01em;margin-bottom:32px}
.rules p{border-top:1px solid var(--tideline);padding:16px 0 17px;font-size:20px;line-height:30px;min-height:94px}
`
const head = (t, n) => `<h1 class="head">${t}</h1><div class="foot">${n}</div>`

const book = {
  cover: (k) => `<div class="cut" style="position:absolute;inset:0">${k.mark('wordmark', 'on-colour-buoy', 'class="cover"')}${k.mark('flag', 'on-dark', 'class="night"')}</div>`,
  logo: (k) => {
    const [flag, name] = k.marks
    const on = (m, g, c) => `<div style="background:${m.variants.find((v) => v.ground === g).under}">${k.mark(m.thing, g, `class="${c}"`)}</div>`
    return `${head('The flag and the name', 2)}
      <div class="marks">${on(flag, 'on-light', 'flag')}${on(name, 'on-dark', 'name')}${on(flag, 'on-dark', 'flag')}<div class="pair">${on(name, 'on-colour-buoy', 'low')}${on(name, 'black', 'low')}</div></div>
      <div class="two"><div><b style="font:400 22px/30px var(--font-headline)">${flag.title}</b><p style="width:250px">${k.esc(flag.clearSpace.text)}</p></div><div><b style="font:400 22px/30px var(--font-headline)">${name.title}</b><p>${k.esc(name.clearSpace.text)}</p><p class="quiet">${k.esc(name.smallest.text)}</p></div></div>`
  },
  colours: (k) => `${head('Colours by day and by night', 3)}<table class="board">${k.colours.map((c) => `<tr><td class="n">${c.name}</td>${c.themes.map((t) => `<td class="s"><i style="background:${t.hex}"></i></td><td class="v"><b>${t.hex}</b><span class="quiet">${t.rgb}</span></td>`).join('')}<td class="j">${k.esc(c.usage)}</td><td class="quiet">${c.themes[0].sits.length ? `Takes ${c.themes[0].sits.slice(0, 2).map((s) => s.name).join(' or ')}` : 'Takes no words'}</td></tr>`).join('')}</table>`,
  type: (k) => `${head('Two typefaces', 4)}<div class="sizes">${k.styles.map((s) => `<div><p><b style="font-weight:400">${s.stack.split(',')[0].replace(/"/g, '')}</b><span class="quiet">${s.fontSize} on ${s.lineHeight}. ${k.esc(s.usage)}</span></p><p class="${s.name}">${k.esc(s.sample)}</p></div>`).join('')}</div>`,
  shape: (k) => `${head('Square, and cut once', 5)}<div class="half"></div>
    <div style="position:absolute;left:56px;top:128px;width:264px"><p>The step is ${k.spacing[0].value}, and the margin of a page is ${k.spacing[1].value}.</p></div>
    <div class="steps">${[1, 2, 3, 5, 7, 14, 24].map((n) => `<i style="height:${n * 8}px"></i>`).join('')}</div>
    <div class="list">${k.words.layout.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>`,
  pictures: (k) => `<img class="sea" src="${k.small(k.pictures[0].name)}" alt="${k.esc(k.pictures[0].alt)}"><div style="position:absolute;left:56px;top:616px;width:760px"><h1 style="font:400 34px/38px var(--font-headline);margin-bottom:12px">The creek</h1><p>${k.esc(k.words.pictures[0])}</p></div><div class="foot">6</div>`,
  rules: (k) => `<div class="rules" style="top:56px"><div><h2>Do</h2>${k.words.do.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div><div><h2>Never</h2>${k.words.never.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div></div><div style="position:absolute;left:56px;bottom:40px;width:760px"><p>${k.esc(k.is)}</p>${k.asides.map((a) => `<p class="quiet">${a.name}: ${a.colours.map((c) => `${c.name.toLowerCase()} ${c.hex}`).join(', ')}. ${k.esc(a.where)}.</p>`).join('')}</div><div class="foot">7</div>`,
}

const slab = (k, w, h, body) => `<div style="position:absolute;inset:0;background:${k.hex('buoy')}"></div><div style="position:absolute;inset:0;background:${k.hex('ink')};clip-path:polygon(100% 0,100% 100%,0 100%)"></div>${body}`
const art = {
  'profile-picture-1080': (k) => `<div style="position:absolute;inset:0;background:${k.hex('fog', 'night')}">${k.mark('flag', 'on-dark', 'style="position:absolute;left:290px;top:290px;width:500px"')}</div>`,
  'x-header-1500x500': (k) => slab(k, 1500, 500, k.mark('wordmark', 'on-colour-buoy', 'style="position:absolute;left:56px;top:56px;width:640px"')),
  'youtube-banner-2560x1440': (k) => `<img src="${k.pictures[0].url}" alt="" style="position:absolute;inset:0;width:2560px;height:1440px;object-fit:cover"><div style="position:absolute;left:560px;top:560px;width:900px;height:320px;background:${k.hex('buoy')}">${k.mark('wordmark', 'on-colour-buoy', 'style="position:absolute;left:80px;top:112px;width:740px"')}</div>`,
  'email-banner-1040x160': (k) => slab(k, 1040, 160, k.mark('wordmark', 'on-colour-buoy', 'style="position:absolute;left:32px;top:32px;width:320px"')),
}

const box = (k, x, y, w, h, text, size, line, colour, family = 'Suez One', more = {}) => ({ x, y, w, h, text, size, line, colour: k.hex(colour), face: k.face(family, 400), ...more })
const logo = (k, thing, ground, x, y, w) => { const v = k.marks.find((m) => m.thing === thing).variants.find((g) => g.ground === ground); return { x, y, w, h: Math.round((w * v.height) / v.width), picture: k.picture(`logos/${v.png[0]}`), alt: v.title, name: v.title } }
const slides = {
  deck: (k) => ({
    width: 1280, height: 720,
    slides: [
      { ground: k.hex('buoy'), boxes: [box(k, 64, 64, 900, 280, 'The point of\nthe whole deck', 112, 1, 'on-deck', 'Suez One', { title: true }), logo(k, 'wordmark', 'on-colour-buoy', 64, 612, 280), box(k, 816, 616, 400, 40, 'Your name, the date', 24, 1.5, 'on-deck', 'Actor', { align: 'right' })] },
      { ground: k.hex('fog'), boxes: [box(k, 64, 64, 1000, 72, 'What this slide says', 56, 1.1, 'ink', 'Suez One', { title: true }), ...['The first thing', 'The second thing', 'The third thing'].flatMap((t, i) => [{ x: 64, y: 232 + i * 120, w: 1152, h: 2, fill: k.hex('tideline') }, box(k, 64, 256 + i * 120, 360, 48, t, 34, 1.2, 'ink'), box(k, 480, 260 + i * 120, 736, 80, 'One sentence that says why it matters.', 26, 1.5, 'slack', 'Actor')])] },
    ],
  }),
  'social-post-1080x1080': (k) => ({ width: 1080, height: 1080, slides: [{ ground: k.hex('fog'), boxes: [{ x: 0, y: 760, w: 1080, h: 320, fill: k.hex('buoy') }, box(k, 72, 72, 936, 560, 'The next boat\ngoes at\nten past four', 136, 1, 'ink', 'Suez One', { title: true }), logo(k, 'wordmark', 'on-colour-buoy', 72, 880, 480)] }] }),
}

const email = {
  signature: (k) => `<table role="presentation" cellpadding="0" cellspacing="0" style="font:400 16px/24px Actor,'Trebuchet MS',sans-serif;color:${k.hex('ink')}"><tr><td style="border-top:4px solid ${k.hex('buoy')};padding-top:12px">Your name<br><span style="color:${k.hex('slack')}">${k.name}</span></td></tr></table>`,
}

const small = (k) => ({ [k.pictures[0].name]: { width: 1120, on: k.hex('ink') } })

export default { page, css, small, book, art, slides, email }
