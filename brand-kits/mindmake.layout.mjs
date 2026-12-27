// mind/make's own pages: the homepage's sheets laid one over another, light Newsreader in two rows, one pen stroke, and the rail
// that marks where you are. The two Brain rooms at the end keep their own colours, as they do on the site.
const page = { width: 1440, height: 900 }

/** The hand-drawn stroke under one phrase, as the homepage draws it (integration.css, --hero-ul). */
const STROKES = [
  'M2.0 16.6 C4.0 16.4 10.2 15.8 14.3 15.3 C18.3 14.8 22.4 14.1 26.5 13.7 C30.6 13.4 34.7 13.3 38.8 13.3 C42.8 13.3 46.9 13.8 51.0 14.0 C55.1 14.1 59.2 14.2 63.3 14.3 C67.3 14.5 71.4 14.8 75.5 14.9 C79.6 15.0 83.7 15.2 87.8 15.1 C91.8 14.9 95.9 14.4 100.0 14.1 C104.1 13.8 108.2 13.6 112.3 13.4 C116.3 13.1 120.4 12.8 124.5 12.7 C128.6 12.6 132.7 12.9 136.8 12.7 C140.8 12.6 144.9 12.1 149.0 11.9 C153.1 11.8 157.2 12.1 161.3 11.9 C165.3 11.7 169.4 11.1 173.5 10.9 C177.6 10.7 181.7 10.9 185.8 10.7 C189.8 10.5 196.0 10.0 198.0 9.9',
  'M2.0 17.1 C4.0 17.2 10.2 17.6 14.3 17.3 C18.3 17.0 22.4 15.8 26.5 15.3 C30.6 14.7 34.7 14.3 38.8 13.8 C42.8 13.3 46.9 12.1 51.0 12.0 C55.1 11.9 59.2 12.8 63.3 13.2 C67.3 13.6 71.4 13.9 75.5 14.3 C79.6 14.6 83.7 15.3 87.8 15.5 C91.8 15.7 95.9 15.8 100.0 15.5 C104.1 15.2 108.2 14.4 112.3 13.9 C116.3 13.5 120.4 13.1 124.5 12.8 C128.6 12.4 132.7 12.0 136.8 11.8 C140.8 11.5 144.9 11.2 149.0 11.2 C153.1 11.2 157.2 11.5 161.3 11.6 C165.3 11.7 169.4 11.9 173.5 11.8 C177.6 11.7 181.7 11.1 185.8 10.9 C189.8 10.6 196.0 10.3 198.0 10.2',
]
let strokes = 0
const ul = (words) => `<span class="ul">${words}<svg viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true"><path d="${STROKES[strokes++ % 2]}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></span>`
/** Rows of a headline; *these words* take the stroke. */
const title = (rows, cls = '') => `<h1 class="title ${cls}">${rows.map((r) => `<span class="row">${r.replace(/\*([^*]+)\*/, (_, w) => ul(w))}</span>`).join('')}</h1>`

const PARTS = ['Words', 'Logo', 'Colour', 'Type', 'Sheets', 'Pictures', 'Buttons', 'Instruments', 'Screens', 'Rooms', 'Rules']
const rail = (at) => `<div class="rail">${PARTS.map((p, i) => `<span class="${i < at ? 'past' : i === at ? 'now' : ''}"><i></i>${p}</span>`).join('')}</div>`
/** A sheet over the last one: which ground it stands on, what ground shows above it, and what it holds. */
const sheet = (ground, under, part, body, cls = '') => `<div class="under g-${under}"></div><div class="sheet g-${ground} ${cls}">${body}${part === null ? '' : rail(PARTS.indexOf(part))}</div>`
const pic = (k, name) => k.pictures.find((p) => p.name === name)
const img = (k, name, attrs = '') => { const p = pic(k, name); return `<img src="${k.small(name)}" alt="${k.esc(p.alt)}" ${attrs}>` }
const upper = (h) => h.toUpperCase()

const css = (k) => `
.page{background:var(--hs-ink);color:var(--hs-cream);font:400 20px/1.5 var(--font-serif)}
.page p{text-wrap:pretty}
.under{position:absolute;inset:0}
.sheet{position:absolute;inset:44px 0 0;border-radius:var(--hs-radius-sheet) var(--hs-radius-sheet) 0 0;box-shadow:var(--hs-shadow-sheet)}
.g-ink{background:var(--hs-ink);--line:rgba(234,223,200,.18);--soft:rgba(234,223,200,.8);--lit:var(--hs-mint)}
.g-first{background:var(--hs-sheet);--line:rgba(234,223,200,.18);--soft:rgba(234,223,200,.8);--lit:var(--hs-mint)}
.g-green{background:var(--hs-sheet-green);--line:rgba(234,223,200,.2);--soft:rgba(234,223,200,.82);--lit:var(--hs-mint)}
.g-cream{background:var(--hs-paper);color:var(--hs-paper-ink);--line:rgba(19,34,26,.22);--soft:rgba(19,34,26,.8);--lit:var(--hs-mint-d)}
.title{position:absolute;left:63px;top:58px;font-family:var(--font-serif);font-size:66px;line-height:1;font-weight:300;letter-spacing:-.045em}
.row{display:block;white-space:nowrap}
.ul{position:relative;display:inline-block;white-space:nowrap;padding-bottom:.1em;margin-bottom:-.1em}
.ul svg{position:absolute;left:0;bottom:0;width:100%;height:.3em;color:var(--hs-mint)}
.soft{color:var(--soft)}
.label{font:400 14px/1.4 var(--font-mono)}
.rail{position:absolute;left:63px;right:63px;bottom:34px;display:grid;grid-template-columns:repeat(${PARTS.length},1fr)}
.rail::before{content:"";position:absolute;left:0;right:0;top:5px;height:1px;background:var(--line)}
.rail span{position:relative;font:400 13px/1.3 var(--font-mono);padding-top:20px;color:var(--soft)}
.rail i{position:absolute;left:0;top:0;width:10px;height:10px;border-radius:50%;border:1px solid var(--soft);background:var(--dot)}
.g-ink{--dot:var(--hs-ink)}.g-first{--dot:var(--hs-sheet)}.g-green{--dot:var(--hs-sheet-green)}.g-cream{--dot:var(--hs-paper)}
.rail .past i{background:var(--soft)}.rail .now{color:var(--lit)}.rail .now i{background:var(--lit);border-color:var(--lit)}
.fill{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}

.cov .wash{position:absolute;inset:0;background:linear-gradient(90deg,rgba(6,17,13,.97) 0,rgba(6,17,13,.9) 30%,rgba(6,17,13,.32) 62%,rgba(6,17,13,.1) 100%),linear-gradient(180deg,rgba(6,17,13,.7) 0,rgba(6,17,13,0) 22%)}
.cov .bar{position:absolute;left:0;right:0;top:0;height:88px;border-bottom:1px solid rgba(157,240,200,.2)}
.cov .bar img{position:absolute;left:63px;top:30px;width:236px}
.cov .title{top:286px;font-size:104px;line-height:.91;font-weight:400;letter-spacing:-.055em}
.cov .lede{position:absolute;left:66px;top:612px;width:560px;font-size:25px;line-height:1.42}
.cov .peek{position:absolute;left:98px;right:98px;bottom:0;height:44px;background:var(--hs-sheet);border-radius:28px 28px 0 0;box-shadow:var(--hs-shadow-sheet)}
.cov .label{position:absolute;right:63px;top:34px}

.who{position:absolute;left:63px;top:232px;width:600px}
.who p{font-size:21px;line-height:1.5;text-wrap:balance}.who p+p{margin-top:18px}
.say{position:absolute;right:63px;top:64px;width:600px}
.say p{border-top:1px solid var(--line);padding:21px 0 22px;font-size:23px;line-height:1.36}
.say p:last-child{border-bottom:1px solid var(--line)}
.heads{position:absolute;left:63px;top:560px;width:600px}
.heads p{font-size:31px;line-height:1.2;letter-spacing:-.03em;font-weight:300;padding:7px 0;white-space:nowrap}

.big{position:absolute;left:50%;top:276px;width:940px;margin-left:-470px}
.big img{width:940px}
.guide{position:absolute;background:var(--lit);opacity:.55}
.three{position:absolute;left:63px;right:63px;top:556px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:48px}
.three div{border-top:1px solid var(--line);padding-top:18px}
.three b{display:block;font:400 26px/1.2 var(--font-serif);letter-spacing:-.02em;margin-bottom:10px}
.three p{text-wrap:balance;font-size:17px;line-height:1.5;color:var(--soft)}.three p+p{margin-top:8px}
.versions{position:absolute;left:63px;right:63px;top:228px;height:484px;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:2fr 1.55fr 1fr;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:3px;overflow:hidden}
.versions div{display:grid;place-items:center}
.versions .c{align-items:end;justify-items:start;padding:0 0 12px 16px}
.four{position:absolute;left:63px;right:63px;top:728px;display:grid;grid-template-columns:repeat(4,1fr)}
.four span{font:400 14px/1.4 var(--font-mono);color:var(--soft)}

.key{position:absolute;left:63px;top:252px;width:340px}
.key p{font-size:19px;line-height:1.5;color:var(--soft)}.key p+p{margin-top:16px}
.grounds{position:absolute;left:520px;right:0;top:0;bottom:86px;display:grid;grid-template-columns:292px repeat(3,1fr);grid-template-rows:56px repeat(13,1fr)}
.grounds>div{padding:0 14px 0 18px;display:flex;align-items:center;min-width:0;border-bottom:1px solid var(--cell)}
.grounds .n{padding:0 18px 0 0;border-bottom:1px solid var(--line);flex-direction:column;align-items:flex-start;justify-content:center}
.grounds .n b{font:400 13px/1.25 var(--font-mono);color:var(--lit)}
.grounds .n span{font-size:13px;line-height:1.2;color:var(--soft);text-wrap:balance}
.grounds .h{font:400 21px/1 var(--font-serif);letter-spacing:-.01em}
.grounds i{flex:none;width:32px;height:32px;margin-right:11px;border-radius:2px;box-shadow:0 0 0 1px var(--cell)}
.grounds .v{font:400 13px/1.35 var(--font-mono)}
.grounds .v b,.grounds .v span{display:block;font-weight:400;white-space:nowrap}
.stack section{position:absolute;left:0;right:0;border-radius:28px 28px 0 0;box-shadow:var(--hs-shadow-sheet)}
.stack .t{position:absolute;left:63px;top:30px;width:400px}
.stack .t b{display:block;font:400 30px/1.1 var(--font-serif);letter-spacing:-.02em;margin-bottom:8px}
.stack .t span{display:block;font-size:17px;line-height:1.4}
.stack .t span+span{font:400 14px/1.4 var(--font-mono);margin-top:8px}
.stack .on{position:absolute;right:63px;top:30px;width:800px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:28px}
.stack .on div{border-top:3px solid currentColor;padding-top:12px}
.stack .on b{display:block;font:400 26px/1.1 var(--font-serif);letter-spacing:-.02em;margin-bottom:6px}
.stack .on span{display:block;font-size:16px;line-height:1.35}.stack .on span+span{font:400 14px/1.4 var(--font-mono);margin-top:6px}

.aa{position:absolute;right:94px;top:2px;font:200 560px/1 var(--font-serif);letter-spacing:-.05em;color:var(--lit)}
.set{position:absolute;left:777px;right:63px;top:556px;font:300 38px/1.32 var(--font-serif);letter-spacing:-.01em}
.set span{display:block;white-space:nowrap}
.faces{position:absolute;left:63px;top:300px;width:640px}
.faces div{border-top:1px solid var(--line);padding:20px 0 22px}
.faces div:last-child{border-bottom:1px solid var(--line)}
.faces b{display:block;font-weight:400;font-size:44px;line-height:1.1;letter-spacing:-.02em}
.faces p{font-size:19px;line-height:1.45;color:var(--soft);margin-top:7px}
.roles{position:absolute;left:63px;right:63px;top:50px;display:grid;grid-template-columns:290px 1fr 130px}
.roles>*{border-top:1px solid var(--line);padding:12px 0 13px;min-height:84px}
.roles .r b{display:block;font:400 21px/1.2 var(--font-serif)}
.roles .r span{display:block;font-size:15px;line-height:1.3;color:var(--soft);width:270px;margin-top:3px;text-wrap:balance}
.roles .z{font:400 13px/1.42 var(--font-mono);color:var(--soft)}.roles .z span{display:block}
.roles .s{white-space:nowrap}

.laps{position:absolute;right:63px;top:64px;width:600px;height:600px}
.laps section{position:absolute;left:0;width:600px;border-radius:28px 28px 0 0;box-shadow:var(--hs-shadow-sheet);padding:26px 0 0 58px}
.laps b{display:block;font:380 34px/1 var(--font-serif);letter-spacing:-.03em}
.laps .m{position:absolute;font:400 14px/1.2 var(--font-mono)}
.laps .v{position:absolute;width:1px}
.laws{position:absolute;left:63px;top:248px;width:560px}
.laws p{border-top:1px solid var(--line);padding:15px 0 16px;font-size:20px;line-height:1.4}
.laws p:last-child{border-bottom:1px solid var(--line)}
.sizes{position:absolute;left:63px;top:606px;width:560px;display:grid;grid-template-columns:repeat(3,1fr);row-gap:12px}
.sizes b{display:block;font:380 32px/1.1 var(--font-serif);letter-spacing:-.02em;color:var(--lit)}
.sizes span{font-size:15px;line-height:1.3;color:var(--soft);display:block;width:160px}

.press{position:absolute;left:63px;right:63px;top:236px;display:grid;grid-template-columns:1.12fr 1fr 1fr;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:3px;overflow:hidden}
.press>div{background:var(--hs-ink);height:246px;padding:26px 28px;position:relative}
.press .why{position:absolute;left:28px;right:28px;bottom:22px;font-size:16px;line-height:1.4;color:var(--soft)}
.door{display:block;position:relative;width:392px;background:var(--hs-mint);color:var(--hs-ink);padding:14px 14px 15px;border-radius:0}
.door b{display:block;font:400 22px/1.15 var(--font-serif)}.door span{display:block;font:400 16px/1.3 var(--font-serif);margin-top:4px;width:320px}.door i{position:absolute;right:14px;bottom:12px;font:400 20px/1 var(--font-grotesque)}
.btn{display:inline-flex;align-items:center;gap:9px;min-height:46px;padding:11px 20px;border-radius:2px;border:1px solid var(--mm-mint-bright);background:var(--mm-mint-bright);color:var(--mm-mint-ink);font:700 15px/1.1 var(--font-grotesque);letter-spacing:-.01em}
.btn.q{background:transparent;border-color:#30463d;color:var(--hs-mint)}
.btn.f{outline:2px solid var(--mm-focus);outline-offset:3px}
.stops{position:relative;display:grid;grid-template-columns:repeat(4,1fr);width:300px;margin:12px 0 0 62px}
.stops::before{content:"";position:absolute;left:0;right:0;top:5px;height:1px;background:var(--hs-mint)}
.stops span{position:relative;font:400 14px/1.3 var(--font-mono);padding-top:20px}.stops i{position:absolute;left:0;top:0;width:10px;height:10px;border:1px solid var(--hs-cream);border-radius:50%;background:var(--hs-ink)}
.stops span:first-child{color:var(--hs-mint)}.stops span:first-child i{background:var(--hs-mint);border-color:var(--hs-mint)}
.step{position:absolute;top:26px;width:44px;height:44px;border:1px solid rgba(234,223,200,.42);border-radius:50%;display:grid;place-items:center;font:400 18px/1 var(--font-grotesque)}

.study{position:absolute;left:0;right:0;top:206px;display:grid;grid-template-columns:repeat(6,240px);grid-auto-rows:190px}
.study img{width:240px;height:190px;object-fit:cover}
.study .w{grid-column:span 2;grid-row:span 2;width:480px;height:380px}
.lead{position:absolute;right:63px;top:62px;width:520px;font-size:20px;line-height:1.46;color:var(--soft)}
.morning{position:absolute;left:63px;top:212px;display:grid;grid-template-columns:repeat(5,250px);column-gap:16px}
.morning figure{position:relative;width:250px;height:340px;clip-path:inset(0 round 14px)}
.morning img{width:250px;height:340px;object-fit:cover}
.morning figcaption{position:absolute;left:18px;right:18px;bottom:20px;font:400 23px/1.16 var(--font-serif);letter-spacing:-.015em;color:var(--hs-paper-ink);text-wrap:balance}
.traps{position:absolute;left:63px;top:572px;display:grid;grid-template-columns:repeat(5,250px);column-gap:16px}
.traps figure{position:relative;width:250px;height:190px;clip-path:inset(0 round 6px)}
.traps img{width:250px;height:332px;object-fit:cover}
.traps .wash{position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,28,22,0) 0,rgba(13,28,22,.16) 34%,rgba(13,28,22,.92) 62%,rgba(13,28,22,.96) 100%)}
.traps figcaption{position:absolute;left:18px;right:18px;bottom:16px;font:400 21px/1.15 var(--font-serif);letter-spacing:-.015em;color:var(--hs-cream)}

.inst{position:absolute;left:63px;right:63px;top:228px;display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:3px;overflow:hidden}
.inst>div{height:252px;padding:22px 26px;display:grid;grid-template-columns:158px 1fr;column-gap:26px;align-items:center;background:var(--mm-bg)}
.inst img{width:158px;height:158px}
.inst b{display:block;font:400 27px/1.1 var(--font-serif);letter-spacing:-.02em;margin-bottom:9px;color:var(--mm-fg)}
.inst p{font-size:17px;line-height:1.42;color:var(--mm-fg2);text-wrap:balance}

.cards{position:absolute;left:63px;top:214px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px;width:1314px}
.cards img{width:318px;height:167px;border-radius:2px}
.bands{position:absolute;left:63px;top:580px;width:1314px;display:flex;gap:14px;align-items:flex-start}
.bands img{height:130px;width:auto;border-radius:2px}
.bands .me{border-radius:50%}
.cap{position:absolute;left:63px;font-size:17px;line-height:1.4;color:var(--soft)}

.room{position:absolute;inset:0}
.room .ob{position:absolute}
.room .chips{position:absolute;left:63px;right:63px;bottom:44px;display:grid;grid-template-columns:repeat(8,1fr);column-gap:14px}
.room .chips i{display:block;height:58px;border-radius:2px;margin-bottom:11px}
.room .chips b{display:block;font:700 15px/1.2 var(--font-grotesque)}
.room .chips span{display:block;font:400 13px/1.35 var(--font-mono);margin-top:3px}
.room .chips small{display:block;font:470 13px/1.35 var(--font-grotesque);margin-top:5px;text-wrap:balance}
.room h2{position:absolute;font:700 20px/1.2 var(--font-grotesque);letter-spacing:-.01em}
.room .p{position:absolute;text-wrap:balance;font:470 19px/1.5 var(--font-grotesque);letter-spacing:-.01em}
.meet{position:absolute;display:flex;align-items:center;gap:12px;height:66px;padding:0 20px 0 10px;border-radius:7px;font:625 17px/1 var(--font-grotesque);letter-spacing:-.01em}
.meet img{width:58px;height:54px;object-fit:contain}
.cut{position:absolute;left:63px;top:640px;width:594px;border-top:1px solid;padding-top:22px}
.cut b{display:block;font:400 34px/1.15 var(--font-grotesque);letter-spacing:0}
.cut span{display:block;font:470 16px/1.5 var(--font-grotesque);letter-spacing:-.01em;margin-top:8px}
.half{position:absolute;top:0;bottom:0;width:720px;overflow:hidden}

.law{position:absolute;top:226px;width:622px}
.law h2{font:300 40px/1 var(--font-serif);letter-spacing:-.035em;margin-bottom:18px}
.law p{border-top:1px solid var(--line);padding:14px 0 15px;font-size:19px;line-height:1.36;text-wrap:balance}
.law p:last-child{border-bottom:1px solid var(--line)}
`

const chips = (a, ink) => `<div class="chips">${a.colours.map((c) => `<div><i style="background:${c.hex};box-shadow:0 0 0 1px ${ink}33"></i><b>${c.name}</b><span>${c.hex}</span><small>${c.usage}</small></div>`).join('')}</div>`
const of = (a, n) => a.colours.find((c) => c.name === n).hex

const book = {
  cover: (k) => `<div class="cov">${img(k, 'archive-engine', 'class="fill"')}<div class="wash"></div>
    <div class="bar">${k.mark('logo', 'on-dark')}<span class="label" data-over="1">Brand book, ${new Date(`${k.date}T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</span></div>
    <div data-over="1" style="--lit:var(--hs-mint)">${title(['AI can copy', 'almost anything', 'except *your* taste.'])}<p class="lede">How mind/make looks and sounds, and every file you need to make something that belongs to it.</p></div><div class="peek"></div></div>`,

  logo: (k) => {
    const [logo, mark, name] = k.marks, W = 940, s = W / logo.variants[0].width, gap = 10 * s, h = logo.variants[0].height * s
    const line = (x, y, w, t) => `<i class="guide" style="left:${x}px;top:${y}px;width:${w}px;height:${t}px"></i>`
    const row = (m, w) => ['on-dark', 'on-light', 'black', 'white'].map((g) => `<div style="background:${m.variants.find((v) => v.ground === g).under}">${k.mark(m.thing, g, `style="width:${w}px"`)}</div>`).join('')
    return [
      sheet('ink', 'first', 'Logo', `${title(['One logo, a mark', 'beside *a name*.'])}
        <div class="big" style="height:${h}px">${k.mark('logo', 'on-dark')}
          ${line(-gap, -gap, W + 2 * gap, 1)}${line(-gap, h + gap, W + 2 * gap, 1)}${line(-gap, -gap, 1, h + 2 * gap)}${line(W + gap, -gap, 1, h + 2 * gap)}${line(30 * s, -gap, 1, h + 2 * gap)}${line(40 * s, -gap, 1, h + 2 * gap)}</div>
        <div class="three">${[logo, mark, name].map((m) => `<div><b>${m.title}</b><p>${k.esc(m.clearSpace.text)}</p><p>${k.esc(m.smallest.text)}</p></div>`).join('')}</div>`),
      sheet('first', 'ink', 'Logo', `${title(['Four versions, and', '*no others*.'])}<p class="lead">${k.esc(k.words.logo[1])}</p>
        <div class="versions">${row(logo, 250)}${row(mark, 112)}${row(name, 196)}</div>
        <div class="four"><span>On a dark ground</span><span>On a light ground</span><span>One colour, black</span><span>One colour, white</span></div>`),
    ]
  },

  colours: (k) => {
    const base = k.colours.filter((c) => c.name.startsWith('mm-')), home = Object.fromEntries(k.colours.filter((c) => c.name.startsWith('hs-')).map((c) => [c.name, c]))
    const line = { ink: '#22322b', raise: '#35473e', paper: '#dedcd0' }
    const cell = (c, t) => { const v = c.themes.find((x) => x.id === t.id) ?? c.themes[0]; return `<div style="background:${k.hex('mm-bg', t.id)};color:${k.hex('mm-fg', t.id)};--cell:${line[t.id]}"><i style="background:${v.hex}"></i><span class="v"><b>${v.hex}</b><span>${v.rgb}</span></span></div>` }
    const on = (c, color) => `<div style="color:${color}"><b>${c.label}</b><span>${k.esc(c.usage)}</span><span>${c.name}, ${c.themes[0].hex}</span><span>${c.themes[0].rgb}</span></div>`
    const L = { 'hs-cream': 'Cream words', 'hs-mint': 'Mint', 'hs-paper-ink': 'Ink words', 'hs-mint-d': 'Dark mint' }
    const w = (n) => ({ ...home[n], label: L[n] })
    const lay = (n, top, name, words) => { const c = home[n], dark = n !== 'hs-paper', ink = dark ? home['hs-cream'].themes[0].hex : home['hs-paper-ink'].themes[0].hex; return `<section style="top:${top}px;bottom:0;background:${c.themes[0].hex};color:${ink}"><div class="t"><b>${name}</b><span>${k.esc(c.usage)}</span><span>${n}, ${c.themes[0].hex}, ${c.themes[0].rgb}</span></div>${words.length ? `<div class="on">${words.map((x) => on(w(x), home[x].themes[0].hex)).join('')}</div>` : ''}</section>` }
    return [
      sheet('ink', 'first', 'Colour', `${title(['Three grounds,', 'one *answer*.'])}
        <div class="key">${k.words.colour.map((t) => `<p>${k.esc(t)}</p>`).join('')}<p>A colour keeps its name on every ground and changes its value, so a piece never needs to know where it sits.</p></div>
        <div class="grounds"><div class="n"></div>${k.themes.map((t) => `<div class="h" style="background:${k.hex('mm-bg', t.id)};color:${k.hex('mm-fg', t.id)};--cell:${line[t.id]}">${t.name}</div>`).join('')}
        ${base.map((c) => `<div class="n"><b>${c.name}</b><span>${k.esc(c.usage)}</span></div>${k.themes.map((t) => cell(c, t)).join('')}`).join('')}</div>`),
      `<div class="under g-ink"></div><div class="stack g-ink"><div style="position:absolute;inset:0;--lit:var(--hs-mint)">${title(['The homepage lays', 'its own *four sheets*.'], 'sheets')}<p class="lead">They are a little warmer than the rest of the site. Cream words go on the three dark sheets, ink words on the cream one, and mint is the pen.</p></div>
        ${lay('hs-ink', 200, 'Ink', ['hs-cream', 'hs-mint'])}${lay('hs-sheet', 392, 'First sheet', [])}${lay('hs-sheet-green', 532, 'Green sheet', [])}${lay('hs-paper', 708, 'Cream sheet', ['hs-paper-ink', 'hs-mint-d'])}</div>`,
    ]
  },

  type: (k) => {
    const show = (s) => `<div class="r"><b>${s.name.replace(/-/g, ' ').replace(/^./, upper)}</b><span>${k.esc(s.usage)}</span></div>`
    const size = (s) => `<div class="z"><span>${s.fontSize}</span><span>line ${s.lineHeight}</span><span>weight ${s.fontWeight}</span></div>`
    const fit = { hero: 50, 'sheet-title': 42, 'product-title': 54, 'page-title': 46 }
    return [
      sheet('green', 'ink', 'Type', `<div class="aa">Aa</div><div class="set"><span>ABCDEFGHIJKLMNOPQRSTU</span><span>VWXYZ abcdefghijklmnop</span><span>qrstuvwxyz 0123456789</span></div>${title(['Light for headlines,', 'regular for *reading*.'])}
        <div class="faces">${k.families.map((f) => `<div><b style="font-family:var(--font-${f.key});${f.key === 'grotesque' ? 'font-weight:700;letter-spacing:-.01em;' : f.key === 'mono' ? 'letter-spacing:0;font-size:38px;line-height:48px;' : 'font-weight:300;letter-spacing:-.035em;'}">${f.family}</b><p>${f.name}. ${k.esc(f.usage)}</p></div>`).join('')}</div>`),
      sheet('cream', 'green', 'Type', `<div class="roles">${k.styles.map((s) => `${show(s)}<div class="s" style="font-family:${k.esc(s.stack).replace(/&quot;/g, "'")};font-weight:${s.fontWeight};letter-spacing:${s.letterSpacing ?? 'normal'};${s.name === 'label' ? 'font-size:14px;letter-spacing:0;padding-top:20px' : s.name === 'button' ? 'padding-top:14px' : `font-size:${fit[s.name] ?? parseFloat(s.fontSize)}px;line-height:1.05`}">${s.name === 'button' ? `<span class="btn">${s.sample}</span>` : s.name === 'reading' ? `<span style="display:block;width:620px;white-space:normal;line-height:1.5">${s.sample}</span>` : k.esc(s.sample)}</div>${size(s)}`).join('')}</div>`),
    ]
  },

  shape: (k) => {
    const v = Object.fromEntries([...k.spacing, ...k.radius].map((t) => [t.name, t]))
    return sheet('ink', 'cream', 'Sheets', `${title(['Each section is a sheet', 'laid over *the last*.'])}
      <div class="laws">${k.words.layout.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>
      <div class="sizes">${[['mm-gutter', 'the margin'], ['hs-sheet-lap', 'one sheet over the next'], ['mm-touch', 'the least a finger gets'], ['hs-radius-sheet', 'the corners of a sheet'], ['hs-radius-card', 'the corners of a card'], ['mm-radius-control', 'the corners of a button']].map(([n, w]) => `<div><b>${v[n].value}</b><span>${w}</span></div>`).join('')}</div>
      <div class="laps"><section style="top:0;height:640px;background:var(--hs-sheet)"><b>A sheet</b></section>
        <section style="top:150px;height:490px;background:var(--hs-paper);color:var(--hs-paper-ink)"><b>The next, on another ground</b></section>
        <section style="top:330px;height:310px;background:var(--hs-sheet-green)"><b>And the one after</b></section>
        <i class="v" style="left:58px;top:-20px;height:660px;background:var(--hs-mint);opacity:.7"></i><span class="m" style="left:70px;top:-20px;color:var(--hs-mint)">One edge for the logo and every headline</span></div>`)
  },

  pictures: (k) => {
    const small = ['index-drawer', 'orrery-alignment', 'method-sight', 'voice-pipe', 'updates-seal', 'prism-light', 'punched-cards', 'workbench-gears', 'window-telescope', 'switch-panel']
    const front = { back: 'Back the work you believe in.', terms: 'Take the money, keep the ending.', calls: 'Make the big call well.', brief: 'Hand over a brief that keeps its point.', yours: 'Keep your work yours, wherever it travels.' }
    const trap = { focus: 'AI amplifies your indecision', time: 'AI eats your time proactively', ip: 'AI takes your IP', truth: 'AI guesses with confidence', think: 'AI thinks for you' }
    return [
      sheet('ink', 'ink', 'Pictures', `${title(['The study: hands,', 'brass and *one window*.'])}<p class="lead">${k.esc(k.words.pictures[0])}</p>
        <div class="study">${img(k, 'study-proofing-press', 'class="w"')}${small.slice(0, 4).map((n) => img(k, `study-${n}`)).join('')}${small.slice(4, 8).map((n) => img(k, `study-${n}`)).join('')}</div>
        <div class="study" style="top:586px;grid-auto-rows:152px">${['bound-folio', 'pricing-balance', 'founder-pantograph', 'briefing-tray', 'window-telescope', 'switch-panel'].map((n) => img(k, `study-${n}`, 'style="height:152px"')).join('')}</div>`),
      sheet('cream', 'ink', 'Pictures', `${title(['The morning light:', 'what *you gain*.'])}<p class="lead">${k.esc(k.words.pictures[1].split('. ').slice(1).join('. '))} The dark cards show the traps.</p>
        <div class="morning">${Object.entries(front).map(([n, t]) => `<figure>${img(k, `morning-${n}`)}<figcaption data-over="1">${t}</figcaption></figure>`).join('')}</div>
        <div class="traps">${Object.entries(trap).map(([n, t]) => `<figure>${img(k, `trap-${n}`)}<div class="wash"></div><figcaption data-over="1">${t}</figcaption></figure>`).join('')}</div>`),
    ]
  },

  presses: (k) => sheet('first', 'cream', 'Buttons', `${title(['Every button names', 'the *whole choice*.'])}<p class="lead">${k.esc(k.words.components[0])} ${k.esc(k.words.components[1])}</p>
    <div class="press">
      <div><span class="door"><b>AI brain</b><span>Put your taste and judgement to work on your next call.</span><i>↗</i></span><p class="why">The door on the homepage. It says what is behind it before anyone presses.</p></div>
      <div><span class="btn">Start building your AI brain</span><p class="why">The main button. Mint, nearly square, bold and in sentence case. One to a view.</p></div>
      <div><span class="btn q">See how it works</span><p class="why">The quiet button, for anything that is not the next step.</p></div>
      <div><span class="step" style="left:28px">←</span><span class="stops"><span><i></i>Focus</span><span><i></i>Time</span><span><i></i>Truth</span><span><i></i>Think</span></span><p class="why">The rail under a row of cards. It fills from the left as the row moves, and it runs along the foot of this book.</p></div>
      <div><span class="btn f">Your AI brain →</span><p class="why">The focus ring is bright mint on every ground, two pixels wide and three away.</p></div>
      <div><p style="font-size:34px;line-height:1.15;letter-spacing:-.02em;--lit:var(--hs-mint)">Own ${ul('your')} judgement</p><p class="why">The pen stroke, drawn by hand, under the one phrase that carries the thought.</p></div>
    </div>`),

  instruments: (k) => sheet('ink', 'first', 'Instruments', `${title(['Six instruments,', '*one meaning* each.'])}<p class="lead">${k.esc(k.words.components[3])} ${k.esc(k.marks[3].clearSpace.text)} ${k.esc(k.marks[3].smallest.text)}</p>
    <div class="inst">${k.marks.slice(3).map((m, i) => `<div>${k.mark(m.thing, 'on-dark')}<div><b>${m.title}</b><p>${k.esc(k.words.instruments[i])}</p></div></div>`).join('')}</div>`),

  screens: (k) => {
    const c = (n) => { const x = k.channel.find((y) => y.name.startsWith(n)); return `<img src="${k.small(x.name)}" alt="${k.esc(x.where)}">` }
    return sheet('green', 'ink', 'Screens', `${title(['What other people', 'see *first*.'])}<p class="lead">A link to any page of the site carries its own card. They are live, and they are the one place a headline is set in Archivo. The files are named after the page.</p>
      <div class="cards">${['share-card-home', 'share-card-ai-brain', 'share-card-about', 'share-card-ideas', 'share-card-contact', 'share-card-questions', 'share-card-new-age', 'share-card-toolkit'].map(c).join('')}</div>
      <div class="bands"><img class="me" src="${k.small(k.channel.find((y) => y.name.startsWith('profile')).name)}" alt="The mark on ink, in a circle">${c('linkedin-personal')}${c('x-header')}${c('youtube')}</div>
      <p class="cap" style="top:730px">Proposed: a profile picture and a banner for LinkedIn, X and YouTube, drawn for this kit from the same film. Nothing uses them yet.</p>`)
  },

  rooms: (k) => {
    const [cr, vi] = k.asides, w = k.words.rooms
    const meet = (a, ink, name, at) => `<span class="meet" style="${at};background:${of(a, a === cr ? 'Shell' : 'Slate')};color:${ink};border:1px solid ${of(a, a === cr ? 'Bronze' : 'Steel')};border-bottom-width:3px">${img(k, name)}Meet your AI brain</span>`
    const C = { p: of(cr, 'Cream'), i: of(cr, 'Umber'), d: of(cr, 'Soft umber') }, V = { p: of(vi, 'Night'), i: of(vi, 'Bone'), d: of(vi, 'Haze') }
    return [
      `<div class="room"><div class="half" style="left:0;background:${C.p};color:${C.i}">${img(k, 'creative-brain-lettering', 'class="ob" style="left:63px;top:92px;width:594px"')}<p class="p" style="left:63px;top:380px;width:560px;font-size:27px;line-height:1.3;font-weight:600">The words are ordinary letters, and the lettering performs the idea.</p><p class="p" style="left:63px;top:480px;width:540px;color:${C.d}">${k.esc(w[4])}</p><p class="p" style="left:63px;top:548px;width:540px;color:${C.d}">${k.esc(w[1])} ${k.esc(w[2])}</p>
          <div class="cut" style="border-color:${C.i}33"><b>Your taste is a superpower.</b><span style="color:${C.d}">The same words, set the normal way. The touch is gone.</span></div><p class="p" style="left:63px;bottom:44px;width:560px;color:${C.d};font-size:16px">Two pages of the site have a room of their own, one for each kind of mind. Nothing links to them yet, and only someone with the address can find them.</p></div>
        <div class="half" style="left:720px;background:${V.p};color:${V.i}">${img(k, 'vision-brain-lettering', 'class="ob" style="left:63px;top:92px;width:594px"')}<p class="p" style="left:63px;top:380px;width:560px;font-size:27px;line-height:1.3;font-weight:600">A common font earns its place when nobody else would use it this way.</p><p class="p" style="left:63px;top:480px;width:540px;color:${V.d}">${k.esc(w[5])}</p><p class="p" style="left:63px;top:548px;width:560px;color:${V.d}">${k.esc(w[3])}</p>
          <div class="cut" style="border-color:${V.i}33"><b>You see it before it exists.</b><span style="color:${V.d}">The same words, set the normal way. The moment is gone.</span></div><p class="p" style="left:63px;bottom:44px;width:560px;color:${V.d};font-size:16px">Krish set this rule on 23 December 2026, with these two pages as the example.</p></div></div>`,
      `<div class="room" style="background:${C.p};color:${C.i}"><div class="ob" style="right:-60px;top:-120px;width:1000px;height:900px;background:radial-gradient(closest-side,${of(cr, 'Blush')}66,transparent)"></div>${img(k, 'creative-brain-silk', 'class="ob" style="right:52px;top:30px;width:620px"')}
        ${img(k, 'creative-brain-lettering-second', 'class="ob" style="left:52px;top:140px;width:640px"')}<h2 style="left:63px;top:54px">${cr.name}</h2>
        <p class="p" data-over="1" style="left:63px;top:440px;width:500px;color:${C.d}">Imagine an AI that could take your work somewhere unexpected and keep what makes it yours.</p>${meet(cr, C.i, 'creative-brain-radio', 'left:63px;top:546px')}${chips(cr, C.i)}</div>`,
      `<div class="room" style="background:${V.p};color:${V.i}"><div class="ob" style="right:-120px;top:-140px;width:1060px;height:940px;background:radial-gradient(closest-side,${of(vi, 'Deep blue')}aa,transparent)"></div>${img(k, 'vision-brain-eye', 'class="ob" style="right:40px;top:86px;width:660px"')}
        ${img(k, 'vision-brain-lettering-plain', 'class="ob" style="left:40px;top:140px;width:640px"')}<h2 style="left:63px;top:54px">${vi.name}</h2>
        <p class="p" data-over="1" style="left:63px;top:440px;width:500px;color:${V.d}">What if your AI could spot the connection between two things you noticed years apart?</p>${meet(vi, V.i, 'vision-brain-model', 'left:63px;top:546px')}${chips(vi, V.i)}</div>`,
    ]
  },

  rules: (k) => [
    sheet('cream', 'green', 'Rules', `${title(['Keep to these, and it', 'will look like *us*.'])}
      <div class="law" style="left:63px"><h2>Do</h2>${k.words.do.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>
      <div class="law" style="right:63px"><h2>Never</h2>${k.words.never.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>`),
  ],
}
// How wide each picture is needed in the book. A picture with a clear ground stays clear; the rest are laid on ink.
const small = (k) => Object.fromEntries([
  ...k.pictures.map((p) => [p.name, p.name.startsWith('creative-brain') || p.name.startsWith('vision-brain') ? { width: /lettering/.test(p.name) ? 1000 : /silk|eye/.test(p.name) ? 900 : 180 } : { width: p.name === 'archive-engine' ? 1920 : p.name === 'study-proofing-press' ? 960 : 500, on: k.hex('hs-ink') }]),
  ...k.channel.map((c) => [c.name, { width: c.name.startsWith('share') ? 700 : Math.min(c.width, 1000), on: k.hex('hs-ink') }]),
])

// The words come straight after the cover: an agency needs to know who it is talking to before it sees a colour.
const cover = book.cover
book.cover = (k) => [cover(k), sheet('first', 'ink', 'Words', `${title(['Said plainly, to the', 'person *who decides*.'])}
  <div class="who"><p>${k.esc(k.is)}</p>${k.words.who.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>
  <div class="heads">${['Own your judgement, and amplify it.', 'High standards deserve an AI that knows yours.', 'Keep the final say on your best work.'].map((t) => `<p>${t}</p>`).join('')}</div>
  <div class="say">${k.words.voice.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>`)]

// ---- art for the networks. All of it is proposed.
const film = (k, css) => { const p = pic(k, 'archive-engine'); return `<img src="${p.url}" alt="" style="position:absolute;object-fit:cover;${css}">` }
const shade = (dir, stops) => `<div style="position:absolute;inset:0;background:linear-gradient(${dir},${stops})"></div>`
const INK = (a) => `rgba(6,17,13,${a})`
const art = {
  'profile-picture-1080': (k) => `<div style="position:absolute;inset:0;background:${k.hex('mm-bg')}">${k.mark('mark', 'on-dark', 'style="position:absolute;left:268px;top:292px;width:544px"')}</div>`,
  'linkedin-company-banner-1128x191': (k) => `<div style="position:absolute;inset:0;background:${k.hex('hs-ink')}"></div>${film(k, 'right:0;top:0;width:700px;height:191px;object-position:50% 78%')}${shade('90deg', `${INK(1)} 0 38%,${INK(.25)} 80%`)}${k.mark('logo', 'on-dark', 'style="position:absolute;left:218px;top:66px;width:320px"')}`,
  'linkedin-personal-banner-1584x396': (k) => `<div style="position:absolute;inset:0;background:${k.hex('hs-ink')}"></div>${film(k, 'right:0;top:0;width:1100px;height:396px;object-position:50% 74%')}${shade('90deg', `${INK(1)} 0 31%,${INK(.18)} 74%`)}${k.mark('logo', 'on-dark', 'style="position:absolute;left:64px;top:64px;width:420px"')}`,
  'x-header-1500x500': (k) => `<div style="position:absolute;inset:0;background:${k.hex('hs-ink')}"></div>${film(k, 'right:0;top:0;width:1080px;height:500px;object-position:50% 72%')}${shade('90deg', `${INK(1)} 0 28%,${INK(.15)} 74%`)}${k.mark('logo', 'on-dark', 'style="position:absolute;left:64px;top:122px;width:430px"')}`,
  'youtube-banner-2560x1440': (k) => `<div style="position:absolute;inset:0;background:${k.hex('hs-ink')}"></div>${film(k, 'right:0;top:0;width:1960px;height:1440px;object-position:20% 50%')}${shade('90deg', `${INK(1)} 0 30%,${INK(.12)} 72%`)}${k.mark('logo', 'on-dark', 'style="position:absolute;left:567px;top:669px;width:560px"')}`,
  'email-banner-1200x240': (k) => `<div style="position:absolute;inset:0;background:${k.hex('hs-ink')}"></div>${film(k, 'right:0;top:0;width:820px;height:240px;object-position:50% 76%')}${shade('90deg', `${INK(1)} 0 34%,${INK(.2)} 78%`)}${k.mark('logo', 'on-dark', 'style="position:absolute;left:48px;top:86px;width:400px"')}`,
}

// ---- editable templates
const serif = 'Newsreader', mono = 'IBM Plex Mono'
const box = (k, x, y, w, h, text, size, line, colour, family = serif, weight = 400, more = {}) => ({ x, y, w, h, text, size, line, colour: k.hex(colour), face: k.face(family, weight), ...more })
const logo = (k, ground, x, y, w) => { const v = k.marks[0].variants.find((g) => g.ground === ground); return { x, y, w, h: Math.round((w * v.height) / v.width), picture: k.picture(`logos/${v.png[0]}`), alt: v.title, name: v.title } }
const photo = (k, name, x, y, w, h) => ({ x, y, w, h, picture: k.picture(`Imagery/${pic(k, name).web}`), alt: pic(k, name).alt, name })
const slides = {
  deck: (k) => ({
    width: 1280, height: 720,
    slides: [
      { ground: k.hex('hs-ink'), boxes: [photo(k, 'archive-engine', 0, 0, 1280, 720), { x: 0, y: 0, w: 620, h: 720, fill: k.hex('hs-ink') }, logo(k, 'on-dark', 56, 48, 220), box(k, 56, 232, 540, 250, 'The point of\nthe whole deck', 80, .96, 'hs-cream', serif, 380, { title: true }), box(k, 56, 612, 540, 40, 'Your name, the date', 22, 1.4, 'hs-mint', serif)] },
      { ground: k.hex('hs-sheet'), boxes: [box(k, 56, 52, 1100, 130, 'One idea, said in\ntwo rows', 60, .98, 'hs-cream', serif, 380, { title: true }), ...['The first thing', 'The second thing', 'The third thing'].flatMap((t, i) => [{ x: 56, y: 248 + i * 122, w: 1168, h: 1, fill: k.hex('mm-seam') }, box(k, 56, 270 + i * 122, 400, 44, t, 32, 1.15, 'hs-mint', serif), box(k, 480, 274 + i * 122, 744, 80, 'One plain sentence that says why it matters to the reader.', 24, 1.45, 'hs-cream', serif)])] },
      { ground: k.hex('hs-paper'), boxes: [photo(k, 'study-index-drawer', 640, 0, 640, 720), box(k, 56, 52, 540, 190, 'A picture, and\nwhat it proves', 60, .98, 'hs-paper-ink', serif, 380, { title: true }), box(k, 56, 470, 520, 130, 'Two or three sentences at most. Say what changed, who it changed for and how you know.', 24, 1.45, 'hs-paper-ink', serif), box(k, 56, 640, 520, 30, 'Where the fact comes from', 16, 1.4, 'hs-mint-d', mono)] },
      { ground: k.hex('hs-sheet-green'), boxes: [box(k, 56, 200, 1168, 220, 'Keep the final say\non your best work.', 96, .94, 'hs-cream', serif, 380, { title: true }), { x: 56, y: 480, w: 1168, h: 1, fill: k.hex('mm-seam') }, logo(k, 'on-dark', 56, 612, 260), box(k, 824, 616, 400, 40, 'mindmake.co', 22, 1.4, 'hs-mint', serif, 400, { align: 'right' })] },
    ],
  }),
  'social-post-1080x1350': (k) => ({
    width: 1080, height: 1350,
    slides: [
      { ground: k.hex('hs-paper'), boxes: [photo(k, 'study-prism-light', 0, 0, 1080, 1080), { x: 0, y: 760, w: 1080, h: 590, fill: k.hex('hs-paper') }, box(k, 72, 818, 936, 300, 'One thought, set\nin two rows.', 108, .96, 'hs-paper-ink', serif, 380, { title: true }), box(k, 72, 1060, 860, 110, 'One sentence that makes the reader want the rest.', 36, 1.35, 'hs-paper-ink', serif), logo(k, 'on-light', 72, 1236, 330)] },
      { ground: k.hex('hs-sheet'), boxes: [box(k, 72, 84, 936, 300, 'The answer,\nplainly.', 108, .96, 'hs-cream', serif, 380, { title: true }), ...['First, what to do.', 'Then, what to check.', 'Last, what to keep.'].flatMap((t, i) => [{ x: 72, y: 470 + i * 210, w: 936, h: 1, fill: k.hex('mm-seam') }, box(k, 72, 510 + i * 210, 936, 60, t, 46, 1.2, 'hs-mint', serif), box(k, 72, 578 + i * 210, 860, 80, 'One plain sentence about it.', 34, 1.35, 'hs-cream', serif)]), logo(k, 'on-dark', 72, 1236, 330)] },
    ],
  }),
}

const email = {
  signature: (k) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font:400 16px/23px Newsreader,Georgia,'Times New Roman',serif;color:${k.hex('mm-fg', 'paper')}">
  <tr><td style="padding:0 0 10px;border-bottom:2px solid ${k.hex('mm-mint', 'paper')}"><span style="font-size:20px;line-height:26px">Your name</span><br><span style="color:${k.hex('mm-fg2', 'paper')}">Your role, mind/make</span></td></tr>
  <tr><td style="padding:10px 0 0"><a href="https://mindmake.co" style="color:${k.hex('mm-mint', 'paper')};text-decoration:none">mindmake.co</a><br><span style="color:${k.hex('mm-fg2', 'paper')}">AI can copy almost anything except your taste.</span></td></tr>
</table>`,
}

export default { page, css, small, book, art, slides, email }
