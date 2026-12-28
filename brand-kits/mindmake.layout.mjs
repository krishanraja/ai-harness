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

const PARTS = ['Words', 'Logo', 'Colour', 'Type', 'Sheets', 'Pictures', 'Buttons', 'Instruments', 'Channels', 'Rooms', 'Files', 'Rules']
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
/* A printed page keeps a blurred shadow as one large picture, so the shadow a sheet casts is drawn here as a gradient. */
.under::after{content:"";position:absolute;left:0;right:0;top:4px;height:68px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.2) 30%,rgba(0,0,0,.58) 70%)}.under.flat::after{content:none}
.sheet{position:absolute;inset:44px 0 0;border-radius:var(--hs-radius-sheet) var(--hs-radius-sheet) 0 0;box-shadow:inset 0 1px 0 rgba(157,240,200,.18)}
.g-ink{background:var(--hs-ink);--line:rgba(234,223,200,.18);--soft:rgba(234,223,200,.8);--lit:var(--hs-mint)}
.g-first{background:var(--hs-sheet);--line:rgba(234,223,200,.18);--soft:rgba(234,223,200,.8);--lit:var(--hs-mint)}
.g-green{background:var(--hs-sheet-green);--line:rgba(234,223,200,.2);--soft:rgba(234,223,200,.82);--lit:var(--hs-mint)}
.g-cream{background:var(--hs-paper);color:var(--hs-paper-ink);--line:rgba(19,34,26,.22);--soft:rgba(19,34,26,.8);--lit:var(--hs-mint-d)}
.title{position:absolute;left:var(--journey-edge);top:58px;font-family:var(--font-serif);font-size:66px;line-height:1;font-weight:300;letter-spacing:-.045em}
.row{display:block;white-space:nowrap}
.ul{position:relative;display:inline-block;white-space:nowrap;padding-bottom:.1em;margin-bottom:-.1em}
.ul svg{position:absolute;left:0;bottom:0;width:100%;height:.3em;color:var(--lit)}
.f{font:400 13px/1.4 var(--font-mono);color:var(--soft);display:block}
.soft{color:var(--soft)}
.tag{font:400 14px/1.4 var(--font-mono)}
.rail{position:absolute;left:var(--journey-edge);right:var(--journey-edge);bottom:34px;display:grid;grid-template-columns:repeat(${PARTS.length},1fr)}
.rail::before{content:"";position:absolute;left:0;right:0;top:5px;height:1px;background:var(--line)}
.rail span{position:relative;font:400 13px/1.3 var(--font-mono);padding-top:20px;color:var(--soft)}
.rail i{position:absolute;left:0;top:0;width:10px;height:10px;border-radius:50%;border:1px solid var(--soft);background:var(--dot)}
.g-ink{--dot:var(--hs-ink)}.g-first{--dot:var(--hs-sheet)}.g-green{--dot:var(--hs-sheet-green)}.g-cream{--dot:var(--hs-paper)}
.rail .past i{background:var(--soft)}.rail .now{color:var(--lit)}.rail .now i{background:var(--lit);border-color:var(--lit)}
.fill{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}

.cov .wash{position:absolute;inset:0;background:linear-gradient(90deg,rgba(6,17,13,.97) 0,rgba(6,17,13,.9) 30%,rgba(6,17,13,.32) 62%,rgba(6,17,13,.1) 100%),linear-gradient(180deg,rgba(6,17,13,.7) 0,rgba(6,17,13,0) 22%)}
.cov .bar{position:absolute;left:0;right:0;top:0;height:88px;border-bottom:1px solid rgba(157,240,200,.2)}
.cov .bar img{position:absolute;left:var(--journey-edge);top:30px;width:236px}
.cov .title{top:286px;font-size:104px;line-height:.91;font-weight:400;letter-spacing:-.055em}
.cov .lede{position:absolute;left:66px;top:612px;width:560px;font-size:25px;line-height:1.42}
.cov .peek{position:absolute;left:98px;right:98px;bottom:0;height:44px;background:var(--hs-sheet);border-radius:28px 28px 0 0;box-shadow:var(--hs-shadow-sheet)}
.cov .tag{position:absolute;right:var(--journey-edge);top:34px}

.who{position:absolute;left:var(--journey-edge);top:232px;width:600px}
.who p{font-size:21px;line-height:1.5;text-wrap:balance}.who p+p{margin-top:18px}
.say{position:absolute;right:var(--journey-edge);top:64px;width:600px}
.say p{border-top:1px solid var(--line);padding:21px 0 22px;font-size:23px;line-height:1.36}
.say p:last-child{border-bottom:1px solid var(--line)}
.heads{position:absolute;left:var(--journey-edge);top:560px;width:600px}
.heads p{font-size:31px;line-height:1.2;letter-spacing:-.03em;font-weight:300;padding:7px 0;white-space:nowrap}

.big{position:absolute;left:50%;top:266px;width:700px;margin-left:-350px}
.big img{width:700px}
.tiny{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:668px;display:grid;grid-template-columns:1fr 1fr;border-radius:3px;overflow:hidden}
.tiny>div{height:96px;display:grid;grid-template-columns:110px 96px 96px 1fr;align-items:center;padding-left:28px;background:var(--mm-bg);color:var(--mm-fg)}
.tiny span{display:flex;align-items:center;gap:12px;font:400 14px/1 var(--font-mono);color:var(--mm-fg2)}.tiny p{font-size:15px;line-height:1.35;color:var(--mm-fg2);padding-right:24px;text-wrap:pretty}
.guide{position:absolute;background:var(--lit);opacity:.55}
.three{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:434px;display:grid;grid-template-columns:repeat(3,1fr);column-gap:48px}
.three div{border-top:1px solid var(--line);padding-top:18px}
.three b{display:block;font:400 26px/1.2 var(--font-serif);letter-spacing:-.02em;margin-bottom:10px}
.three p{text-wrap:balance;font-size:17px;line-height:1.5;color:var(--soft)}.three p+p{margin-top:8px}
.versions{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:264px;height:488px;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:2fr 1.55fr 1fr;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:3px;overflow:hidden}
.versions div{display:grid;place-items:center;position:relative;padding-bottom:26px}
.versions .f{position:absolute;left:14px;bottom:10px}
.four{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:234px;display:grid;grid-template-columns:repeat(4,1fr)}
.four span{font:400 14px/1.4 var(--font-mono);color:var(--soft)}

.pairs{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:262px;display:grid;grid-template-columns:repeat(5,1fr);column-gap:18px}
.pairs .eg{height:160px;padding:16px 20px 18px;border-radius:3px;box-shadow:0 0 0 1px var(--line);display:flex;flex-direction:column;justify-content:space-between}
.pairs .eg b{display:block;font:300 32px/1.04 var(--font-serif);letter-spacing:-.04em}
.pairs .eg i{display:block;height:1px;margin:14px 0 12px}
.pairs .eg i+span{font:400 17px/1.3 var(--font-serif)}
.pairs .job{font-size:17px;line-height:1.3;margin-top:14px;min-height:44px;text-wrap:balance}
.pairs dl{display:grid;grid-template-columns:62px 1fr;font:400 13px/1.35 var(--font-mono);row-gap:7px;margin-top:12px;border-top:1px solid var(--line);padding-top:12px}
.pairs dt{color:var(--soft)}.pairs dd span{display:block;color:var(--soft)}
.rule{position:absolute;left:650px;top:62px;width:728px;font-size:20px;line-height:1.45;color:var(--soft)}
.grounds{position:absolute;left:var(--journey-edge);right:var(--journey-edge);display:grid;grid-template-columns:1fr repeat(3,226px)}
.grounds>div{padding:0 14px 0 20px;display:flex;align-items:center;min-width:0;border-bottom:1px solid var(--cell)}
.grounds .n{padding:12px 34px 13px 0;border-bottom:1px solid var(--line);display:grid;grid-template-columns:172px 1fr;align-items:center;column-gap:16px}
.grounds .n b{font:400 14px/1.3 var(--font-mono);color:var(--lit)}
.grounds .n span{font-size:15px;line-height:1.34;color:var(--soft);text-wrap:balance}
.grounds.close .n{padding-top:9px;padding-bottom:10px}
.grounds.airy .n{padding-top:16px;padding-bottom:17px}
.grounds .h{height:50px;font:400 20px/1 var(--font-serif);letter-spacing:-.01em}
.grounds i{flex:none;width:34px;height:34px;margin-right:13px;border-radius:2px;box-shadow:0 0 0 1px var(--cell)}
.grounds .v{font:400 14px/1.35 var(--font-mono)}
.grounds .v b,.grounds .v span{display:block;font-weight:400;white-space:nowrap}
.stack section{position:absolute;left:0;right:0;border-radius:28px 28px 0 0;box-shadow:var(--hs-shadow-sheet)}
.stack .t{position:absolute;left:var(--journey-edge);top:20px;width:430px}
.stack .t b{display:block;font:400 27px/1.1 var(--font-serif);letter-spacing:-.02em;margin-bottom:6px}
.stack .t span{display:block;font-size:15px;line-height:1.35;text-wrap:pretty}
.stack .t span+span{font:400 14px/1.4 var(--font-mono);margin-top:6px}
.stack .on{position:absolute;right:var(--journey-edge);top:20px;width:868px;display:grid;grid-template-columns:198px 220px 252px 132px;column-gap:22px}
.stack .on div{border-top:3px solid currentColor;padding-top:9px}
.stack .on p{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px}.stack .on b{font:400 21px/1.1 var(--font-serif);letter-spacing:-.02em}.stack .on i{font:400 13px/1 var(--font-mono)}
.stack .on span{display:block;font-size:15px;line-height:1.3;text-wrap:pretty}.stack .on span+span{font:400 13px/1.4 var(--font-mono);margin-top:4px}
.stack .work{position:absolute;right:var(--journey-edge);top:26px;width:810px;display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:40px}
.stack .work b{display:block;font:300 44px/1.02 var(--font-serif);letter-spacing:-.045em}
.stack .work p{font-size:18px;line-height:1.4;margin-top:10px}

.aa{position:absolute;left:770px;top:22px;font:200 500px/1 var(--font-serif);letter-spacing:.02em;white-space:nowrap;color:var(--lit)}
.set{position:absolute;left:777px;right:var(--journey-edge);top:560px;font:300 34px/1.5 var(--font-serif)}
.set span{display:block;white-space:nowrap}
.faces{position:absolute;left:var(--journey-edge);top:254px;width:640px}
.faces div{border-top:1px solid var(--line);padding:18px 0 20px}
.faces div:last-child{border-bottom:1px solid var(--line)}
.faces b{display:block;font-weight:400;font-size:44px;line-height:1.1;letter-spacing:-.02em}
.faces p{font-size:19px;line-height:1.45;color:var(--soft);margin-top:7px}
.real{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:168px}
.real>div{display:grid;grid-template-columns:1fr 410px;column-gap:28px;align-items:center;border-top:1px solid var(--line);padding:9px 0 10px}
.dense{top:162px}.dense>div{padding:7px 0 9px}
.real>div:last-child{border-bottom:1px solid var(--line)}
.real .s{white-space:nowrap;overflow:visible}.real .wrap{white-space:normal;max-width:860px}
.real .r b{display:block;font:400 19px/1.2 var(--font-serif)}
.real .r span{display:block;font-size:14px;line-height:1.32;color:var(--soft);margin-top:3px;text-wrap:balance}
.real .r .f{font-size:13px;margin-top:4px}.real .r .f+span{margin-top:5px}
.both{position:absolute;left:var(--journey-edge);top:226px;width:560px}
.both .phone{width:350px;padding:26px 20px 28px;border:1px solid var(--line);border-radius:22px;margin-top:14px}
.both .f+div{margin-top:12px}
.sizes2{position:absolute;right:var(--journey-edge);top:64px;width:660px;border-collapse:collapse}
.sizes2 td,.sizes2 th{border-top:1px solid var(--line);padding:8px 0 9px;text-align:left;font:400 14px/1.35 var(--font-mono)}
.sizes2 th{border:0;color:var(--soft);padding-top:0}.sizes2 td:first-child{font:400 18px/1.25 var(--font-serif)}
.sizes2 tr:last-child td{border-bottom:1px solid var(--line)}

.laps{position:absolute;right:var(--journey-edge);top:64px;width:600px;height:600px}
.laps section{position:absolute;left:0;width:600px;border-radius:28px 28px 0 0;box-shadow:var(--hs-shadow-sheet);padding:26px 0 0 58px}
.laps b{display:block;font:380 34px/1 var(--font-serif);letter-spacing:-.03em}
.laps .m{position:absolute;font:400 14px/1.2 var(--font-mono)}
.laps .v{position:absolute;width:1px}
.laws{position:absolute;left:var(--journey-edge);top:228px;width:560px}
.laws p{border-top:1px solid var(--line);padding:12px 0 13px;font-size:19px;line-height:1.36;text-wrap:balance}
.laws p:last-child{border-bottom:1px solid var(--line)}
.sizes{position:absolute;left:var(--journey-edge);top:566px;width:600px;display:grid;grid-template-columns:repeat(4,1fr);column-gap:18px;row-gap:16px}
.sizes b{display:block;font:380 29px/1.1 var(--font-serif);letter-spacing:-.02em;color:var(--lit)}
.sizes span{font-size:15px;line-height:1.3;color:var(--soft);display:block;text-wrap:balance}

.states{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:234px;display:grid;grid-template-columns:repeat(5,1fr)}
.states .h{font:400 18px/1.2 var(--font-serif);padding:0 0 12px 24px}
.states .c{height:136px;padding:22px 0 0 24px;background:var(--mm-bg);color:var(--mm-fg)}
.states .c .f{color:var(--mm-fg2);margin-top:14px}
.more{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:570px;display:grid;grid-template-columns:repeat(4,1fr);column-gap:26px}
.more>div{border-top:1px solid var(--line);padding-top:16px;height:190px;position:relative}
.more .why{position:absolute;left:0;right:0;top:128px;font-size:15px;line-height:1.38;color:var(--soft);text-wrap:pretty}
.door{display:block;position:relative;width:300px;background:var(--mm-chrome-mint);color:var(--hs-ink);padding:11px 14px 12px}
.door small{display:block;font:400 13px/1.3 var(--font-mono)}.door b{display:block;font:450 21px/1.15 var(--font-serif);margin-top:2px}.door span{display:block;font:400 15px/1.28 var(--font-serif);margin-top:3px;width:236px}.door svg{position:absolute;right:14px;bottom:13px}
.btn{display:inline-flex;align-items:center;gap:9px;min-height:46px;padding:11px 18px;border-radius:2px;border:1px solid var(--mm-mint-bright);background:var(--mm-mint-bright);color:var(--mm-mint-ink);font:700 15px/1.1 var(--font-grotesque);letter-spacing:-.01em;white-space:nowrap}
.btn.over{background:var(--mm-button-hover);border-color:var(--mm-mint-bright);box-shadow:0 0 0 4px var(--mm-mint-wash)}
.btn.down{background:var(--mm-mint-dim);border-color:var(--mm-mint-dim)}
.btn.key{outline:2px solid var(--mm-focus);outline-offset:3px}
.btn.off{opacity:.6}
.btn.q{background:transparent;border-color:var(--mm-seam);color:var(--hs-mint)}
.stops{position:relative;display:grid;grid-template-columns:repeat(4,1fr);width:300px;margin-top:8px}
.stops::before{content:"";position:absolute;left:0;right:0;top:5px;height:1px;background:var(--hs-mint)}
.stops span{position:relative;font:400 14px/1.3 var(--font-mono);padding-top:20px}.stops i{position:absolute;left:0;top:0;width:10px;height:10px;border:1px solid var(--hs-cream);border-radius:50%;background:var(--hs-sheet)}
.stops span:first-child{color:var(--hs-mint)}.stops span:first-child i{background:var(--hs-mint);border-color:var(--hs-mint)}

.study{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:230px;display:grid;grid-template-columns:repeat(6,1fr);column-gap:14px;row-gap:12px}
.study img{width:100%;height:136px;object-fit:cover;border-radius:2px}
.study .f,.gain .f{margin-top:7px;white-space:nowrap}
.lead{position:absolute;right:var(--journey-edge);top:62px;width:560px;font-size:19px;line-height:1.46;color:var(--soft)}
.gain{position:absolute;left:var(--journey-edge);right:var(--journey-edge);display:grid}
.gain img{width:100%;object-fit:cover}
.gain .in{position:relative}
.gain .in b{position:absolute;left:16px;right:14px;bottom:18px;font:400 19px/1.16 var(--font-serif);letter-spacing:-.015em;text-wrap:balance}
.gain .wash{position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,28,22,0) 0,rgba(13,28,22,.16) 34%,rgba(13,28,22,.92) 62%,rgba(13,28,22,.96) 100%)}

.inst{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:232px;display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:3px;overflow:hidden}
.inst>div{height:256px;padding:20px 26px 18px;display:grid;grid-template-columns:148px 1fr;grid-template-rows:1fr auto;column-gap:26px;align-items:center;background:var(--mm-bg)}
.inst .f{grid-column:span 2;color:var(--mm-fg2)}
.inst img{width:148px;height:148px}
.inst b{display:block;font:400 27px/1.1 var(--font-serif);letter-spacing:-.02em;margin-bottom:9px;color:var(--mm-fg)}
.inst p{font-size:17px;line-height:1.42;color:var(--mm-fg2);text-wrap:balance}

.cards{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:248px;display:grid;grid-template-columns:repeat(5,1fr);column-gap:24px;row-gap:46px}
.cards img,.arts img{width:100%;border-radius:2px;display:block}.cards p{font-size:18px;line-height:1.3;margin-top:12px}
.under-cards{position:absolute;left:var(--journey-edge);top:664px;width:1100px;font-size:17px;line-height:1.45;color:var(--soft);text-wrap:balance}
.arts{position:absolute;left:var(--journey-edge);right:var(--journey-edge);top:234px;display:grid;grid-template-columns:1fr 1fr;column-gap:26px;row-gap:26px;align-items:start}
.arts p{font-size:17px;line-height:1.38;margin-top:12px}.arts .f{margin-top:3px}
.arts .beside{display:grid;grid-template-columns:148px 1fr;column-gap:26px;align-items:center;margin-top:34px}.arts .me{width:148px;border-radius:50%}
.arts .safe{position:relative}.arts .safe i{position:absolute;box-shadow:inset 0 0 0 2px var(--hs-cream)}

.map{position:absolute;left:var(--journey-edge);top:230px;width:560px}
.map div{display:grid;grid-template-columns:158px 1fr;border-top:1px solid var(--line);padding:9px 0 10px;align-items:baseline}
.map div:last-child{border-bottom:1px solid var(--line)}
.map b{font:400 15px/1.3 var(--font-mono);color:var(--lit)}.map span{font-size:16px;line-height:1.35;color:var(--soft);text-wrap:balance}
.both .sheet-lede-phone{text-wrap:balance}
.show{position:absolute;right:var(--journey-edge);top:64px;width:660px;display:grid;grid-template-columns:repeat(2,1fr);column-gap:26px;row-gap:22px;align-items:start}
.show .f{margin-top:8px}
.frame{position:relative;overflow:hidden;border-radius:2px}.mini{position:absolute;left:0;top:0}
.sig{background:#fff;padding:20px 22px;border-radius:2px}
.pair2{position:absolute;top:230px;width:648px;height:514px;border-radius:3px;overflow:hidden}
.room{position:absolute;inset:0}
.room .ob{position:absolute}
.room .chips{position:absolute;left:var(--journey-edge);right:var(--journey-edge);bottom:44px;display:grid;grid-template-columns:repeat(8,1fr);column-gap:14px}
.room .chips i{display:block;height:58px;border-radius:2px;margin-bottom:11px}
.room .chips b{display:block;font:700 15px/1.2 var(--font-grotesque)}
.room .chips span{display:block;font:400 13px/1.35 var(--font-mono);margin-top:3px}
.room .chips small{display:block;font:470 13px/1.35 var(--font-grotesque);margin-top:5px;text-wrap:balance}
.room h2{position:absolute;font:700 20px/1.2 var(--font-grotesque);letter-spacing:-.01em}
.room .p{position:absolute;text-wrap:balance;font:470 19px/1.5 var(--font-grotesque);letter-spacing:-.01em}
.meet{position:absolute;display:flex;align-items:center;gap:12px;height:66px;padding:0 20px 0 10px;border-radius:7px;font:625 17px/1 var(--font-grotesque);letter-spacing:-.01em}
.meet img{width:58px;height:54px;object-fit:contain}
.cut{position:absolute;left:40px;right:40px;bottom:32px;border-top:1px solid;padding-top:18px}
.cut b{display:block;font:400 30px/1.15 var(--font-grotesque);letter-spacing:0}
.cut span{display:block;font:470 16px/1.5 var(--font-grotesque);letter-spacing:-.01em;margin-top:8px}

.law{position:absolute;top:232px;width:622px}
.law h2{font:300 40px/1 var(--font-serif);letter-spacing:-.035em;margin-bottom:18px}
.law p{border-top:1px solid var(--line);padding:12px 0 13px;font-size:18px;line-height:1.36;text-wrap:balance}
.law p:last-child{border-bottom:1px solid var(--line)}
`

const chips = (a, ink) => `<div class="chips">${a.colours.map((c) => `<div><i style="background:${c.hex};box-shadow:0 0 0 1px ${ink}33"></i><b>${c.name}</b><span>${c.hex}</span><small>${c.usage}</small></div>`).join('')}</div>`
const of = (a, n) => a.colours.find((c) => c.name === n).hex

/** A file's name, under the thing it holds. */
const f = (name) => `<span class="f">${name}</span>`
/** Arrows are drawn: the brand's own faces do not all hold them. */
const ARROWS = { right: 'M1 7H14M9 2L14 7L9 12', left: 'M14 7H1M6 2L1 7L6 12', out: 'M3 12L12 3M5 3H12V10' }
const arrow = (way, size = 15) => `<svg viewBox="0 0 15 14" width="${size}" height="${Math.round(size * 0.93)}" aria-hidden="true"><path d="${ARROWS[way]}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square"/></svg>`

const book = {
  cover: (k) => `<div class="cov">${img(k, 'archive-engine', 'class="fill"')}<div class="wash"></div>
    <div class="bar">${k.mark('logo', 'on-dark')}<span class="tag" data-over="1">Brand book, ${new Date(`${k.date}T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</span></div>
    <div data-over="1" style="--lit:var(--hs-mint)">${title(['AI can copy', 'almost anything', 'except *your* taste.'])}<p class="lede">How mind/make looks and sounds, and the name of the file to use for each job.</p></div><div class="peek"></div></div>`,

  logo: (k) => {
    const [logo, mark, name] = k.marks, W = 700, s = W / logo.variants[0].width, gap = 10 * s, h = logo.variants[0].height * s
    const line = (x, y, w, t) => `<i class="guide" style="left:${x}px;top:${y}px;width:${w}px;height:${t}px"></i>`
    const row = (m, w) => ['on-dark', 'on-light', 'black', 'white'].map((g) => { const v = m.variants.find((x) => x.ground === g); return `<div style="background:${v.under};--soft:${g === 'on-dark' ? k.hex('mm-fg2') : g === 'on-light' ? k.hex('mm-fg2', 'paper') : g === 'black' ? '#4a4a4a' : '#c8c8c8'}">${k.mark(m.thing, g, `style="width:${w}px"`)}${f(v.svg)}</div>` }).join('')
    const sizes = (theme, ground) => `<div data-theme="${theme}">${[40, 24].map((n) => `<span>${k.mark('mark', ground, `style="width:${n}px;height:${n}px;object-fit:contain"`)}${n}</span>`).join('')}<span><img src="${k.icons.find((i) => i.name === 'favicon.svg').url}" alt="The icon" style="width:16px;height:16px">16</span><p>${theme === 'ink' ? 'Real sizes in pixels, on ink. The 40 and the 24 are the mark, the 16 is the icon.' : 'The same on paper. The mark is the light version, the icon does not change.'}</p></div>`
    return [
      sheet('ink', 'first', 'Logo', `${title(['One logo, a mark', 'beside *a name*.'])}
        <div class="big" style="height:${h}px">${k.mark('logo', 'on-dark')}
          ${line(-gap, -gap, W + 2 * gap, 1)}${line(-gap, h + gap, W + 2 * gap, 1)}${line(-gap, -gap, 1, h + 2 * gap)}${line(W + gap, -gap, 1, h + 2 * gap)}${line(30 * s, -gap, 1, h + 2 * gap)}${line(40 * s, -gap, 1, h + 2 * gap)}</div>
        <div class="three">${[logo, mark, name].map((m) => `<div><b>${m.title}</b><p>${k.esc(m.clearSpace.text)}</p><p>${k.esc(m.smallest.text).replace(/[\w/-]+\.svg/g, '<span style="white-space:nowrap">$&</span>')}</p></div>`).join('')}</div>
        <div class="tiny">${sizes('ink', 'on-dark')}${sizes('paper', 'on-light')}</div>`),
      sheet('first', 'ink', 'Logo', `${title(['Four versions, and', '*no others*.'])}<p class="lead">${k.esc(k.words.logo[1])} Every file is in the logos folder, with PNG copies 2400, 1024 or 512 pixels wide for PowerPoint and Canva.</p>
        <div class="four"><span>On a dark ground</span><span>On a light ground</span><span>One ink, black</span><span>One ink, white</span></div>
        <div class="versions">${row(logo, 244)}${row(mark, 104)}${row(name, 190)}</div>`),
    ]
  },

  colours: (k) => {
    const base = k.colours.filter((c) => c.name.startsWith('mm-')), home = Object.fromEntries(k.colours.filter((c) => c.name.startsWith('hs-')).map((c) => [c.name, c]))
    const line = { ink: '#22322b', raise: '#35473e', paper: '#dedcd0' }
    const cell = (c, t) => { const v = c.themes.find((x) => x.id === t.id) ?? c.themes[0]; return `<div style="background:${k.hex('mm-bg', t.id)};color:${k.hex('mm-fg', t.id)};--cell:${line[t.id]}"><i style="background:${v.hex}"></i><span class="v"><b>${v.hex}</b><span>${v.rgb}</span></span></div>` }
    const table = (list, top, more = '') => `<div class="grounds ${more}" style="top:${top}px"><div class="n"></div>${k.themes.map((t) => `<div class="h" style="background:${k.hex('mm-bg', t.id)};color:${k.hex('mm-fg', t.id)};--cell:${line[t.id]}">${t.name}</div>`).join('')}${list.map((c) => `<div class="n"><b>${c.name}</b><span>${k.esc(c.usage)}</span></div>${k.themes.map((t) => cell(c, t)).join('')}`).join('')}</div>`
    const words = ['mm-bg', 'mm-bg2', 'mm-fg', 'mm-fg2', 'mm-muted', 'mm-rule', 'mm-seam', 'mm-amber']
    const on = (c, color) => `<div style="color:${color}"><p><b>${c.label}</b><i>${c.name}</i></p><span>${k.esc(c.usage)}</span><span>${c.themes[0].hex.length > 7 ? `${c.themes[0].hex.slice(0, 7)} at ${Math.round((parseInt(c.themes[0].hex.slice(7), 16) / 255) * 100)}%` : `${c.themes[0].hex}, ${c.themes[0].rgb}`}</span></div>`
    const L = { 'hs-cream': 'Cream words', 'hs-mint': 'Mint', 'hs-line': 'Lines', 'hs-paper-ink': 'Ink words', 'hs-mint-d': 'Dark mint', 'hs-line-d': 'Lines', 'hs-cream-2': 'Quiet words', 'hs-paper-ink-2': 'Quiet words' }
    const flat = (n, g) => { const hex = (x) => k.hex(x), c = hex(n), a = c.length > 7 ? parseInt(c.slice(7), 16) / 255 : 1, p = (x, i) => parseInt(x.slice(1 + i * 2, 3 + i * 2), 16); return `#${[0, 1, 2].map((i) => Math.round(p(c, i) * a + p(hex(g), i) * (1 - a)).toString(16).padStart(2, '0')).join('')}` }
    const lay = (n, top, name, inside) => { const c = home[n], ink = n !== 'hs-paper' ? home['hs-cream'].themes[0].hex : home['hs-paper-ink'].themes[0].hex; return `<section style="top:${top}px;bottom:0;background:${c.themes[0].hex};color:${ink}"><div class="t"><b>${name}</b><span>${k.esc(c.usage)}</span><span>${n} ${c.themes[0].hex}, ${c.themes[0].rgb}</span></div>${inside}</section>` }
    const three = (list, dark) => `<div class="on">${list.map((x) => on({ ...home[x], label: L[x] }, home[/line/.test(x) ? (dark ? 'hs-cream' : 'hs-paper-ink') : x].themes[0].hex)).join('')}</div>`
    const work = (rows, line2, press) => `<div class="work" style="--lit:var(--hs-mint)"><div><b>${rows.replace(/\*([^*]+)\*/, (_, w) => ul(w))}</b><p>${line2}</p></div><span class="btn" style="background:var(--hs-mint);border-color:var(--hs-mint);color:var(--hs-ink)">${press}</span></div>`
    return [
      sheet('ink', 'first', 'Colour', `${title(['Two sets of colour,', 'one to a *section*.'])}<p class="rule">${k.esc(k.uses.rule.text)}</p>
        <div class="pairs">${k.uses.jobs.map((j) => { const hex = (n) => k.hex(n, j.theme), g = hex(j.ground), l = (n) => (hex(n).length > 7 ? flat(n, j.ground) : hex(n)); return `<div><div class="eg" style="background:${g};color:${hex(j.words)};--lit:${hex(j.accent)}"><b>Own ${ul('your')} judgement.</b><div><i style="background:${j.line ? l(j.line) : 'transparent'}"></i><span style="color:${hex(j.accent)}">The answer, in mint</span></div></div><p class="job">${j.job}</p><dl>${[['Ground', 'ground'], ['Words', 'words'], ['Quiet words', 'quiet'], ['Mint', 'accent'], ['Lines', 'line']].filter(([, x]) => j[x]).map(([n, x]) => `<dt>${n}</dt><dd>${l(j[x])}<span>${j[x]}</span></dd>`).join('')}</dl></div>` }).join('')}</div>`),
      sheet('first', 'ink', 'Colour', `${title(['The page and *its words*.'])}<p class="lead">${k.esc(k.words.colour[1])} A colour keeps its name on every ground and changes its value.</p>${table(words.map((n) => base.find((c) => c.name === n)), 176, 'airy')}`),
      sheet('ink', 'first', 'Colour', `${title(['Mint, and *what it does*.'])}<p class="lead">${k.esc(k.words.colour[0])}</p>${table(base.filter((c) => !words.includes(c.name)), 164, 'close')}`),
      `<div class="under flat g-ink"></div><div class="stack g-ink"><div style="position:absolute;inset:0 0 auto;height:200px;z-index:1;--lit:var(--hs-mint)">${title(['The homepage lays', 'its own *four sheets*.'], 'sheets')}<p class="lead">They are a little warmer than the rest of the site. Cream words go on the three dark sheets and ink words on the cream one. Decks, posts and banners use them too.</p></div>
        ${lay('hs-ink', 230, 'Ink', three(['hs-cream', 'hs-cream-2', 'hs-mint', 'hs-line'], true))}${lay('hs-sheet', 376, 'First sheet', work('Own *your* judgement.', 'Cream words, a mint button and one pen stroke.', 'Start building your AI brain'))}${lay('hs-sheet-green', 526, 'Green sheet', work('Keep the *final say*.', 'The same words and the same mint, one shade up.', 'Start building your AI brain'))}${lay('hs-paper', 662, 'Cream sheet', `${three(['hs-paper-ink', 'hs-paper-ink-2', 'hs-mint-d', 'hs-line-d'], false)}<div class="g-cream" style="background:none">${rail(PARTS.indexOf('Colour'))}</div>`)}</div>`,
    ]
  },

  type: (k) => {
    const wide = k.styles.filter((s) => !(s.name.endsWith('-phone') && k.phones.get(s.name.slice(0, -6)))), heads = wide.filter((s) => parseFloat(s.fontSize) > 40 && s.group === wide[0].group), rest = wide.filter((s) => !heads.includes(s))
    const said = (s) => k.whole(`${s.fontSize}, line ${s.lineHeight}, weight ${s.fontWeight}`), cap = (n) => n.replace(/-/g, ' ').replace(/^./, upper)
    const about = (s) => `<div class="r"><b>${cap(s.name)}</b>${f(said(s))}<span>${k.esc(s.usage)}</span></div>`
    const show = { hero: 'Own your judgement.', 'sheet-title': 'Keep the final say on your best work.', 'section-title': 'One decision is enough to begin.', 'product-title': 'The AI Brain', 'page-title': 'Ideas you can use.' }
    const at = (n) => k.whole(k.styles.find((s) => s.name === n).fontSize)
    const files = k.files.filter((x) => /^fonts\/[^/]+\.ttf$/.test(x.path)).map((x) => x.path.slice(6))
    const phone = (s) => { const p = k.phones.get(s.name); return p ? k.whole(`${p.fontSize}, ${p.lineHeight}`) : 'the same' }
    return [
      sheet('green', 'ink', 'Type', `<div class="aa">Aa</div><div class="set"><span>ABCDEFGHIJKLMNOPQRSTUVWXYZ</span><span>abcdefghijklmnopqrstuvwxyz</span><span>0123456789</span></div>${title(['Light for sections, regular', 'to *open a page* and to read.'])}
        <div class="faces">${k.families.map((x) => `<div><b style="font-family:var(--font-${x.key});${x.key === 'grotesque' ? 'font-weight:700;letter-spacing:-.01em;' : x.key === 'mono' ? 'letter-spacing:0;font-size:38px;line-height:48px;' : 'font-weight:300;letter-spacing:-.035em;'}">${x.family}</b><p>${x.name}. ${k.esc(x.usage)}</p>${f(files.filter((n) => n.startsWith(x.family.replace(/ /g, ''))).join(', '))}</div>`).join('')}</div>`),
      sheet('cream', 'green', 'Type', `${title(['Headlines, at *real size*.'])}<p class="lead">Every line is drawn at the size it has on a computer. The sizes here are whole pixels, and tokens.json holds the exact ones.</p><div class="real dense">${heads.map((s) => `<div><div class="s"><span class="${s.name}">${show[s.name] ?? k.esc(s.sample)}</span></div>${about(s)}</div>`).join('')}</div>`),
      sheet('first', 'cream', 'Type', `${title(['Reading, buttons and *labels*.'])}<div class="real">${rest.map((s) => `<div><div class="s wrap">${s.name === 'button' ? `<span class="btn">${s.sample}</span>` : `<span class="${s.name}">${k.esc(s.sample)}</span>`}</div>${about(s)}</div>`).join('')}</div>`),
      sheet('green', 'first', 'Type', `${title(['One headline,', '*two sizes*.'])}
        <div class="both">${f(`On a computer, ${at('sheet-title')}`)}<div class="sheet-title">Own your judgement,<br>and amplify it.</div><div style="height:30px"></div>${f(`On a phone 390 wide, ${k.whole(k.phones.get('sheet-title').fontSize)}`)}<div class="phone"><div class="sheet-title-phone">Own your judgement, and amplify it.</div><div class="sheet-lede-phone" style="margin-top:14px">The sentence under it goes from ${at('sheet-lede')} to ${k.whole(k.phones.get('sheet-lede').fontSize)}.</div></div></div>
        <table class="sizes2"><tr><th>Size, and line height</th><th style="width:168px">On a computer</th><th style="width:150px">On a phone</th></tr>${wide.map((s) => `<tr><td>${cap(s.name)}</td><td>${k.whole(`${s.fontSize}, ${s.lineHeight}`)}</td><td>${phone(s)}</td></tr>`).join('')}${[...k.spacing, ...k.radius].filter((t) => k.phones.get(t.name) && t.name !== 'hs-radius-sheet').map((t) => `<tr><td>${{ 'journey-edge': 'Left and right margin', 'journey-space': 'Space above a section', 'mm-header-bar': 'Masthead height', 'hs-sheet-lap': 'One sheet over the next' }[t.name] ?? t.name}</td><td>${k.whole(t.value)}</td><td>${k.whole(k.phones.get(t.name))}</td></tr>`).join('')}</table>`),
    ]
  },

  shape: (k) => {
    const v = Object.fromEntries([...k.spacing, ...k.radius].map((t) => [t.name, t]))
    return sheet('ink', 'green', 'Sheets', `${title(['Each section is a sheet', 'laid over *the last*.'])}
      <div class="laws">${k.words.layout.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>
      <div class="sizes">${[['journey-edge', 'The left and right margin'], ['journey-space', 'Above and below a section'], ['hs-sheet-lap', 'How far a sheet covers the last'], ['mm-touch', 'The smallest height for anything you tap'], ['hs-radius-sheet', 'The top corners of a sheet'], ['vs-tilt-card-radius', 'The corners of the nine picture cards'], ['hs-radius-card', 'The corners of the five dark cards'], ['mm-radius-control', 'The corners of a button']].map(([n, w]) => `<div><b>${k.whole(v[n].value)}</b><span>${w}</span></div>`).join('')}</div>
      <div class="laps"><section style="top:0;height:640px;background:var(--hs-sheet)"><b>A sheet</b></section>
        <section style="top:150px;height:490px;background:var(--hs-paper);color:var(--hs-paper-ink)"><b>The next, on another ground</b></section>
        <section style="top:330px;height:310px;background:var(--hs-sheet-green)"><b>And the one after</b></section>
        <i class="v" style="left:58px;top:-20px;height:660px;background:var(--hs-mint);opacity:.7"></i><span class="m" style="left:70px;top:-20px;color:var(--hs-mint)">One margin for the logo and every headline</span></div>`)
  },

  pictures: (k) => {
    const study = k.pictures.filter((p) => p.name.startsWith('study-')), morning = k.pictures.filter((p) => p.name.startsWith('morning-')), traps = ['trap-focus', 'trap-time', 'trap-ip', 'trap-truth', 'trap-think']
    const says = { 'morning-back': 'Back the work you believe in.', 'morning-yours': 'Keep your work yours, wherever it travels.', 'trap-focus': 'AI amplifies your indecision', 'trap-time': 'AI eats your time proactively', 'trap-ip': 'AI takes your IP', 'trap-truth': 'AI guesses with confidence', 'trap-think': 'AI thinks for you' }
    return [
      sheet('first', 'ink', 'Pictures', `${title(['The study: hands,', 'brass and *one window*.'])}<p class="lead">${k.esc(k.words.pictures[0])} Every file is in Imagery. Its name starts with mindmake and ends with its size, so the cover picture is <span style="white-space:nowrap">mindmake-archive-engine.</span></p>
        <div class="study">${study.map((p) => `<figure>${img(k, p.name)}${f(p.name)}</figure>`).join('')}</div>`),
      sheet('cream', 'first', 'Pictures', `${title(['The morning light:', 'what *you gain*.'])}<p class="lead">${k.esc(k.words.pictures[1].split('. ').slice(1).join('. '))} The dark pictures show what goes wrong. Below, two morning cards and five dark ones wear their words.</p>
        <div class="gain" style="top:232px;grid-template-columns:repeat(9,1fr);column-gap:12px">${morning.map((p) => `<figure>${img(k, p.name, 'style="height:174px;border-radius:9px"')}${f(p.name)}</figure>`).join('')}</div>
        <div class="gain" style="top:466px;grid-template-columns:repeat(7,1fr);column-gap:16px">${Object.entries(says).map(([n, t]) => `<figure><div class="in" style="clip-path:inset(0 round ${n.startsWith('trap') ? 6 : 18}px)">${img(k, n, 'style="height:258px"')}${n.startsWith('trap') ? '<div class="wash"></div>' : ''}<b data-over="1" style="color:var(${n.startsWith('trap') ? '--hs-cream' : '--hs-paper-ink'})">${t}</b></div>${f(n)}</figure>`).join('')}</div>`),
    ]
  },

  presses: (k) => {
    const states = [['Resting', ''], ['Pointed at', 'over'], ['Pressed', 'down'], ['Reached by keyboard', 'key'], ['Unavailable', 'off']]
    const val = (st, t) => ({ '': [k.hex('mm-mint-bright', t), `words ${k.hex('mm-mint-ink', t)}`], over: [k.hex('mm-button-hover', t), `4px edge ${k.hex('mm-mint-wash', t)}`], down: [k.hex('mm-mint-dim', t), 'one pixel lower'], key: [`ring ${k.hex('mm-focus', t)}`, '2px wide, 3px away'], off: [k.hex('mm-mint-bright', t), 'the whole button at 60%'] })[st]
    const band = (t) => states.map(([, c]) => `<div class="c" data-theme="${t}"><span class="btn ${c}"${c === 'down' ? ' data-over="1"' : ''}>${c === 'down' ? '<span data-over="1" style="background-image:linear-gradient(transparent,transparent)">See how it works</span>' : 'See how it works'}</span>${f(val(c, t).join('<br>'))}</div>`).join('')
    return sheet('first', 'cream', 'Buttons', `${title(['Every button names', 'the *whole choice*.'])}<p class="lead">${k.esc(k.words.components[0])} ${k.esc(k.words.components[1])} The ring is bright mint on ink, and dark mint on paper and cream.</p>
    <div class="states">${states.map(([n]) => `<div class="h">${n}</div>`).join('')}${band('ink')}${band('paper')}</div>
    <div class="more">
      <div><span class="door"><small>Build your</small><b>AI brain</b><span>Put your taste and judgement to work on your next call.</span>${arrow('out', 16)}</span><p class="why">The first button on the homepage, filled with mm-chrome-mint. It says what is behind it.</p></div>
      <div><span class="btn q">See how it works</span><p class="why">The quiet button, for anything that is not the next step: no fill, a thin line and mint words. Pointed at, it fills with ${k.hex('mm-mint-wash')}.</p></div>
      <div style="--soft:rgba(234,223,200,.8)"><span style="display:inline-block;background:var(--hs-paper);padding:16px 18px"><span style="display:inline-block;color:var(--hs-paper-ink);background:var(--hs-paper);font-size:18px;line-height:24px;padding:9px 14px;border:1px solid var(--hs-line-d);border-radius:6px;outline:2px solid var(--hs-mint-d);outline-offset:3px">AI takes your IP</span></span><p class="why">A card on the homepage's cream sheet, reached by keyboard. The ring there is ${k.hex('hs-mint-d')}.</p></div>
      <div><span class="stops"><span><i></i>Focus</span><span><i></i>Time</span><span><i></i>Truth</span><span><i></i>Think</span></span><p class="why">The row of stops under a set of cards. It fills from the left as the cards move, and it runs along the foot of this book.</p></div>
    </div>`)
  },

  instruments: (k) => sheet('ink', 'first', 'Instruments', `${title(['Six instruments,', '*one meaning* each.'])}<p class="lead">${k.esc(k.words.components[3])} ${k.esc(k.marks[3].clearSpace.text)} ${k.esc(k.marks[3].smallest.text)}</p>
    <div class="inst">${k.marks.slice(3).map((m, i) => `<div>${k.mark(m.thing, 'on-dark')}<div><b>${m.title}</b><p>${k.esc(k.words.instruments[i])}</p></div>${f(m.variants.find((v) => v.ground === 'on-dark').svg)}</div>`).join('')}</div>`),

  channels: (k) => {
    const get = (n) => k.channel.find((y) => y.name.startsWith(n)), size = (x) => `${x.width} by ${x.height}`
    const cards = k.channel.filter((c) => c.name.startsWith('share-card')), short = (c) => c.where.replace(/^A shared link to (the )?/, '').replace(/ page$/, '').replace(/^./, upper)
    const fig = (n, more = '') => { const x = get(n); return `<figure><img ${more} src="${k.small(x.name)}" alt="${k.esc(x.where)}"><p>${k.esc(x.where)}, ${size(x)}</p>${f(x.file)}</figure>` }
    const y = get('youtube'), me = get('profile'), strip = [507 / 2560, 508 / 1440, 1546 / 2560, 424 / 1440].map((n) => `${(n * 100).toFixed(2)}%`)
    return [
      sheet('green', 'ink', 'Channels', `${title(['What other people', 'see *first*.'])}<p class="lead">A link to a page of the site carries its own card, 1200 by 630. These ten are live. They are the one place a headline is set in Archivo.</p>
      <div class="cards">${cards.map((c) => `<figure><img src="${k.small(c.name)}" alt="${k.esc(c.where)}"><p>${short(c)}</p></figure>`).join('')}</div>
      <p class="under-cards">The files are in Channel art, and 00 WHICH FILE GOES WHERE.txt there says which page each one is for.</p>`),
      sheet('first', 'green', 'Channels', `${title(['LinkedIn banners,', '*proposed*.'])}<p class="lead">Drawn for this kit from the homepage film. Krish has not approved them yet, so do not publish one until START HERE says it is live. The words sit clear of the profile picture on a computer and on a phone.</p>
      <div class="arts">${fig('linkedin-personal-banner-1584')}${fig('linkedin-company-banner-1128')}${fig('linkedin-personal-banner-line')}${fig('linkedin-company-banner-line')}</div>
      <p class="under-cards" style="width:1160px;top:auto;bottom:108px">Two PowerPoint files in Templates make the banners with a line. Change the words there and nothing else moves. how-they-crop.jpg shows what LinkedIn hides.</p>`),
      sheet('green', 'first', 'Channels', `${title(['X, YouTube and the', '*profile picture*.'])}<p class="lead">These are proposed too, so wait for Krish before you publish one. how-they-crop.jpg shows what each network hides, on a computer and on a phone.</p>
      <div class="arts"><div>${fig('x-header')}<figure class="beside"><img class="me" src="${k.small(me.name)}" alt="${k.esc(me.where)}"><div><p style="margin:0">${k.esc(me.where)}, ${size(me)}. Every network shows it as a circle, and the mark stays inside.</p>${f(me.file)}</div></figure></div>
        <figure><div class="safe"><img src="${k.small(y.name)}" alt="${k.esc(y.where)}"><i style="left:${strip[0]};top:${strip[1]};width:${strip[2]};height:${strip[3]}"></i></div><p>${y.where}, ${size(y)}. Only the part inside the line shows on every screen, so the logo stays in it.</p>${f(y.file)}</figure></div>`),
    ]
  },

  rooms: (k) => {
    const [cr, vi] = k.asides, w = k.words.rooms
    const meet = (a, ink, name, at) => `<span class="meet" style="${at};background:${of(a, a === cr ? 'Shell' : 'Slate')};color:${ink};border:1px solid ${of(a, a === cr ? 'Bronze' : 'Steel')};border-bottom-width:3px">${img(k, name)}Meet your AI brain</span>`
    const C = { p: of(cr, 'Cream'), i: of(cr, 'Umber'), d: of(cr, 'Soft umber') }, V = { p: of(vi, 'Night'), i: of(vi, 'Bone'), d: of(vi, 'Haze') }
    const half = (side, c, pic, big, small, same, lost) => `<div class="room pair2" style="inset:auto;top:232px;${side}:var(--journey-edge);background:${c.p};color:${c.i};box-shadow:0 0 0 1px ${c.i}2e">${img(k, pic, 'class="ob" style="left:30px;top:6px;width:520px"')}<p class="p" style="left:40px;top:230px;width:560px;font-size:23px;line-height:1.3;font-weight:600">${big}</p><p class="p" style="left:40px;top:304px;width:560px;font-size:17px;color:${c.d}">${small}</p>
          <div class="cut" style="border-color:${c.i}33"><b>${same}</b><span style="color:${c.d}">${lost}</span></div></div>`
    const files = (list) => `<p class="p f" style="left:var(--journey-edge);top:632px;width:640px;font:400 13px/1.5 var(--font-mono);color:inherit;letter-spacing:0">${list.map((n) => pic(k, n).file).join('<br>')}</p>`
    return [
      sheet('ink', 'first', 'Rooms', `${title(['Two pages with', '*a look of their own*.'])}<p class="lead">The Creative Brain and Vision Brain pages are at mindmake.co/creative and mindmake.co/visionary. Nothing links to them yet, and only someone with the address can find them. Their colours, lettering and objects stay there.</p>
        ${half('left', C, 'creative-brain-lettering', k.esc(w[0]), `${k.esc(w[3])} ${k.esc(w[1])}`, 'Your taste is a superpower.', 'An example of what not to do: the same words set the normal way.')}${half('right', V, 'vision-brain-lettering', 'A common font earns its place when nobody else would use it this way.', `${k.esc(w[4])} ${k.esc(w[2])}`, 'You see it before it exists.', 'An example of what not to do: the same words set the normal way.')}`),
      `<div class="room" style="background:${C.p};color:${C.i}"><div class="ob" style="right:-60px;top:-120px;width:1000px;height:900px;background:radial-gradient(closest-side,${of(cr, 'Blush')}66,transparent)"></div>${img(k, 'creative-brain-silk', 'class="ob" style="right:52px;top:30px;width:620px"')}
        ${img(k, 'creative-brain-lettering', 'class="ob" style="left:48px;top:112px;width:640px"')}<h2 style="left:var(--journey-edge);top:54px">${cr.name}</h2>
        <p class="p" data-over="1" style="left:var(--journey-edge);top:420px;width:500px;color:${C.d}">Imagine an AI that could take your work somewhere unexpected and keep what makes it yours.</p>${meet(cr, C.i, 'creative-brain-radio', 'left:var(--journey-edge);top:516px')}${files(['creative-brain-lettering', 'creative-brain-silk', 'creative-brain-radio'])}${chips(cr, C.i)}</div>`,
      `<div class="room" style="background:${V.p};color:${V.i}"><div class="ob" style="right:-120px;top:-140px;width:1060px;height:940px;background:radial-gradient(closest-side,${of(vi, 'Deep blue')}aa,transparent)"></div>${img(k, 'vision-brain-eye', 'class="ob" style="right:40px;top:56px;width:640px"')}
        ${img(k, 'vision-brain-lettering', 'class="ob" style="left:48px;top:112px;width:640px"')}<h2 style="left:var(--journey-edge);top:54px">${vi.name}</h2>
        <p class="p" data-over="1" style="left:var(--journey-edge);top:420px;width:500px;color:${V.d}">What if your AI could spot the connection between two things you noticed years apart?</p>${meet(vi, V.i, 'vision-brain-model', 'left:var(--journey-edge);top:516px')}${files(['vision-brain-lettering', 'vision-brain-eye', 'vision-brain-model'])}${chips(vi, V.i)}</div>`,
    ]
  },

  files: (k) => {
    const what = { logos: 'The logo, the mark, the name and the six instruments, each as SVG and PNG, and one PDF for a printer', icons: 'For browser tabs, phones and app lists', colours: 'palette.pdf to look at, palette.txt to copy from, tokens.css and tokens.json for code', fonts: 'Install these first. The web folder inside is for a website', 'Channel art': 'Link cards, banners, a profile picture, the words for each profile and what each network hides', Imagery: 'Every picture, large and web size. RIGHTS.csv says where each may be used', Templates: 'A deck, a post and two banners to edit, each with a PDF of how it should look', Email: 'The signature and the banner under it' }
    const mini = (name, n, w, photo) => { const d = k.templates.find((t) => t.name === name).slides, page = k.slidePages({ ...d, slides: [d.slides[n]] })[0].replace(/^<section class="page" style="/, `<div class="mini" style="width:${d.width}px;height:${d.height}px;zoom:${w / d.width};`).replace(/<\/section>$/, '</div>').replace(/data:image\/jpeg;base64,[^"')]+/, () => k.small(photo)); return `<div class="frame" style="width:${w}px;height:${Math.round((d.height * w) / d.width)}px">${page}</div>` }
    const has = (at) => k.files.find((x) => x.path.startsWith(at)).path.split('/').pop()
    return sheet('green', 'ink', 'Files', `${title(['What is in the folder,', 'and *where*.'])}
      <div class="map">${Object.entries(what).filter(([n]) => k.files.some((x) => x.path.startsWith(`${n}/`))).map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}<div><b>00 START HERE</b><span>Which file to use for which job, and what is still waiting for a yes</span></div></div>
      <div class="show"><div>${mini('deck', 0, 317, 'archive-engine')}${f(has('Templates/mindmake-deck.pptx'))}<div style="height:22px"></div>${mini('deck', 1, 317)}<p style="font-size:15px;line-height:1.35;margin-top:8px;color:var(--soft)">Two of the deck's four slides</p></div><div>${mini('social-post-1080x1350', 0, 317, 'study-prism-light')}${f(has('Templates/mindmake-social-post'))}</div>
        <div style="grid-column:span 2;display:grid;grid-template-columns:1fr 1fr;column-gap:26px;align-items:start"><div><img src="${k.url(`Email/mindmake-email-banner-1040x160.png`)}" alt="The email banner" style="width:317px">${f('mindmake-email-banner-1040x160.png')}</div><div><div class="sig">${email.signature(k)}</div>${f('mindmake-signature.html')}</div></div></div>`)
  },

  rules: (k) => [
    sheet('cream', 'green', 'Rules', `${title(['Keep to these, and it', 'will look like *us*.'])}
      <div class="law" style="left:var(--journey-edge)"><h2>Do</h2>${k.words.do.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>
      <div class="law" style="right:var(--journey-edge)"><h2>Never</h2>${k.words.never.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>`),
  ],
}
// How wide each picture is needed in the book. A picture with a clear ground stays clear; the rest are laid on ink.
const small = (k) => Object.fromEntries([
  ...k.pictures.map((p) => [p.name, p.name.startsWith('creative-brain') || p.name.startsWith('vision-brain') ? { width: /lettering/.test(p.name) ? 900 : /silk|eye/.test(p.name) ? 760 : 160 } : { width: p.name === 'archive-engine' ? 1600 : 440, on: k.hex('hs-ink') }]),
  ...k.channel.map((c) => [c.name, { width: c.name.startsWith('share') ? 500 : Math.min(c.width, 1200), on: k.hex('hs-ink') }]),
])

// The words come straight after the cover: an agency needs to know who it is talking to before it sees a colour.
const cover = book.cover
book.cover = (k) => [cover(k), sheet('first', 'ink', 'Words', `${title(['Said plainly, to the', 'person *who decides*.'])}
  <div class="who"><p>${k.esc(k.is)}</p>${k.words.who.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>
  <div class="heads">${['Own your judgement, and amplify it.', 'High standards deserve an AI that knows yours.', 'Keep the final say on your best work.'].map((t) => `<p>${t}</p>`).join('')}</div>
  <div class="say">${k.words.voice.map((t) => `<p>${k.esc(t)}</p>`).join('')}</div>`)]

// ---- art for the networks. All of it is proposed. The words and the logo stay clear of what each network lays over the lower left.
const film = (k, css) => { const p = pic(k, 'archive-engine'); return `<img src="${p.url}" alt="" style="position:absolute;object-fit:cover;${css}">` }
const shade = (dir, stops) => `<div style="position:absolute;inset:0;background:linear-gradient(${dir},${stops})"></div>`
const INK = (a) => `rgba(6,17,13,${a})`
const ground = (k) => `<div style="position:absolute;inset:0;background:${k.hex('hs-ink')}"></div>`
/** One line from the site, set the way the site sets it. */
const line = (k, rows, css) => `<style>.ul{position:relative;white-space:nowrap;display:inline-block}.ul svg{position:absolute;left:0;bottom:-.02em;width:100%;height:.3em;color:${k.hex('hs-mint')}}</style><div style="position:absolute;font:300 60px/1 var(--font-serif);letter-spacing:-.045em;color:${k.hex('hs-cream')};--lit:${k.hex('hs-mint')};${css}">${rows.map((r) => `<div style="white-space:nowrap">${r.replace(/\*([^*]+)\*/, (_, w) => ul(w))}</div>`).join('')}</div>`
const LINE = ['AI can copy', 'almost anything', 'except *your* taste.'], LINE2 = ['AI can copy almost anything', 'except *your* taste.']
/** The banners a person can edit too: where the picture starts, which part of it shows, how the ink thins over it, and where the logo sits. */
const BANNERS = {
  'linkedin-personal-banner-1584x396': { width: 1584, height: 396, film: [484, 1100, 50, 74], fade: [[0, 1], [0.32, 1], [0.74, 0.1], [1, 0]], logo: [64, 36, 380], cover: [48, 134, 536, true] },
  'linkedin-company-banner-1128x191': { width: 1128, height: 191, film: [500, 628, 50, 80], fade: [[0, 1], [0.45, 1], [0.7, 0.1], [1, 0]], logo: [300, 63, 300], cover: [24, 84, 232, false] },
}
const banner = (k, n, more = '') => { const b = BANNERS[n]; return `${ground(k)}${film(k, `left:${b.film[0]}px;top:0;width:${b.film[1]}px;height:${b.height}px;object-position:${b.film[2]}% ${b.film[3]}%;filter:brightness(1.18)`)}${shade('90deg', b.fade.map(([at, a]) => `${INK(a)} ${at * 100}%`).join(','))}${more}${k.mark('logo', 'on-dark', `style="position:absolute;left:${b.logo[0]}px;top:${b.logo[1]}px;width:${b.logo[2]}px"`)}` }
/** The banners that carry a line. The finished picture and the PowerPoint file are both drawn from these numbers, so they cannot differ: every word is on the dark side, and the picture starts where the words have ended. */
const LINED = {
  'linkedin-personal-banner-1584x396': { rows: LINE, film: [1064, 520, 44, 78], fade: [[0, 1], [0.68, 1], [0.86, 0.1], [1, 0]], logo: [640, 44, 260], line: [640, 140, 72] },
  'linkedin-company-banner-1128x191': { rows: LINE2, film: [720, 408, 62, 80], fade: [[0, 1], [0.65, 1], [0.88, 0.1], [1, 0]], logo: [300, 28, 200], line: [300, 88, 40] },
}
const lined = (k, n) => { const b = LINED[n]; return `${ground(k)}${film(k, `left:${b.film[0]}px;top:0;width:${b.film[1]}px;height:${BANNERS[n].height}px;object-position:${b.film[2]}% ${b.film[3]}%;filter:brightness(1.18)`)}${shade('90deg', b.fade.map(([at, a]) => `${INK(a)} ${at * 100}%`).join(','))}${line(k, b.rows, `left:${b.line[0]}px;top:${b.line[1]}px;font-size:${b.line[2]}px`)}${k.mark('logo', 'on-dark', `style="position:absolute;left:${b.logo[0]}px;top:${b.logo[1]}px;width:${b.logo[2]}px"`)}` }
const art = {
  'profile-picture-1080': (k) => `${ground(k)}${k.mark('mark', 'on-dark', 'style="position:absolute;left:268px;top:292px;width:544px"')}`,
  'linkedin-company-banner-1128x191': (k) => banner(k, 'linkedin-company-banner-1128x191'),
  'linkedin-company-banner-line-1128x191': (k) => lined(k, 'linkedin-company-banner-1128x191'),
  'linkedin-personal-banner-1584x396': (k) => banner(k, 'linkedin-personal-banner-1584x396'),
  'linkedin-personal-banner-line-1584x396': (k) => lined(k, 'linkedin-personal-banner-1584x396'),
  'x-header-1500x500': (k) => `${ground(k)}${film(k, 'right:0;top:0;width:1080px;height:500px;object-position:50% 72%')}${shade('90deg', `${INK(1)} 0 28%,${INK(.1)} 74%`)}${k.mark('logo', 'on-dark', 'style="position:absolute;left:64px;top:196px;width:430px"')}`,
  'youtube-banner-2560x1440': (k) => `${ground(k)}${film(k, 'right:0;top:0;width:1960px;height:1440px;object-position:20% 50%')}${shade('90deg', `${INK(1)} 0 30%,${INK(.12)} 72%`)}${k.mark('logo', 'on-dark', 'style="position:absolute;left:567px;top:669px;width:560px"')}`,
  'email-banner-1040x160': (k) => `${ground(k)}${film(k, 'right:0;top:0;width:640px;height:160px;object-position:50% 80%;filter:brightness(1.12)')}${shade('90deg', `${INK(1)} 0 40%,${INK(.12)} 78%`)}${k.mark('logo', 'on-dark', 'style="position:absolute;left:40px;top:54px;width:300px"')}`,
}

// ---- editable templates. Headlines are Newsreader Light, as everywhere else.
const serif = 'Newsreader', mono = 'IBM Plex Mono'
const box = (k, x, y, w, h, text, size, line, colour, family = serif, weight = 400, more = {}) => ({ x, y, w, h, text, size, line, colour: k.hex(colour), face: k.face(family, weight), ...more })
const head = (k, x, y, w, h, text, size, line, colour) => box(k, x, y, w, h, text, size, line, colour, serif, 300, { title: true, name: 'Headline' })
const logo = (k, ground, x, y, w) => { const v = k.marks[0].variants.find((g) => g.ground === ground); return { x, y, w, h: Math.round((w * v.height) / v.width), picture: k.picture(`logos/${v.png[0]}`), alt: v.title, name: v.title } }
/** A picture that fills its box, with what falls outside trimmed and still there to move. px and py say which part shows, in hundredths. */
const photo = (k, name, x, y, w, h, px = 50, py = 50) => { const own = pic(k, name), p = own.large ? { ...own, ...own.large, web: own.large.file } : own, scale = Math.max(w / p.width, h / p.height), sx = 1 - w / (p.width * scale), sy = 1 - h / (p.height * scale); return { x, y, w, h, picture: k.picture(`Imagery/${p.web}`), alt: p.alt, name: 'Picture', ...(sx > 0.001 || sy > 0.001 ? { crop: [sx * px / 100, sy * py / 100, sx * (1 - px / 100), sy * (1 - py / 100)] } : {}) } }
/** The pen stroke as a shape PowerPoint can move and stretch: a thin outline that follows the same path. x and w come from the phrase it goes under. */
const pen = (k, x, y, w, h, thick = 3) => {
  const at = STROKES[0].slice(1).split('C').map((part) => part.trim().split(/ +/).slice(-2).map(Number)).map(([px, py]) => [px * w / 200, py * h / 24])
  const up = at.map(([px, py]) => [px, py - thick / 2]), down = at.map(([px, py]) => [px, py + thick / 2]).reverse()
  return { x, y, w, h, fill: k.hex('hs-mint'), points: [...up, ...down], name: 'Pen stroke, move it under the phrase you choose' }
}
/** Where "your" sits in the line, in ems of Newsreader Light at the headline's spacing: how far in it starts, and how wide it is. */
const YOUR = [2.658, 1.72]
/** Two slides: the banner, and the same banner with what the network covers drawn over it, so nobody exports the guide by mistake. */
const bannerSlides = (n) => (k) => {
  const { width, height, cover } = BANNERS[n], b = LINED[n], ink = k.hex('hs-ink'), [lx, ly, size] = b.line, big = height > 300, last = ly + (b.rows.length - 1) * size
  const boxes = [photo(k, 'archive-engine', b.film[0], 0, b.film[1], height, b.film[2], b.film[3]), { x: 0, y: 0, w: width, h: height, name: 'Fade', fade: b.fade.map(([at, a]) => [at, ink, a]) }, { ...logo(k, 'on-dark', ...b.logo), name: 'Logo' },
    { ...head(k, lx, ly, big ? 560 : 520, b.rows.length * size, b.rows.join('\n').replace(/\*/g, ''), size, 1, 'hs-cream'), letters: -0.045, anchor: 'bottom', rows: b.rows.length }, pen(k, lx + YOUR[0] * size, last + size * 0.73, YOUR[1] * size, size * 0.3)]
  const [x, y, d, round] = cover
  return { width, height, slides: [
    { ground: ink, notes: 'Keep the same number of lines. Move the pen stroke under the one phrase that matters, or delete it.', boxes },
    { ground: ink, notes: 'A guide to look at. Save the slide before this one, never this one.', boxes: [...boxes, { x, y, w: d, h: d, guide: k.hex('hs-mint'), round, name: 'Guide: the profile picture covers this' }, box(k, x + (round ? 90 : 16), y + (big ? 96 : 20), d - (round ? 180 : 32), big ? 100 : 60, big ? 'The profile picture covers\nthis on a phone. Keep words\nand the logo out of it.' : 'The logo covers this.\nKeep words out.', big ? 24 : 18, 1.3, 'hs-cream', serif)] },
  ] }
}
const slides = {
  deck: (k) => ({
    width: 1280, height: 720,
    slides: [
      { ground: k.hex('hs-ink'), boxes: [photo(k, 'archive-engine', 0, 0, 1280, 720), { x: 0, y: 0, w: 1280, h: 720, name: 'Fade', fade: [[0, k.hex('hs-ink'), 1], [0.4, k.hex('hs-ink'), 0.94], [0.72, k.hex('hs-ink'), 0.2], [1, k.hex('hs-ink'), 0]] }, logo(k, 'on-dark', 56, 48, 220), head(k, 56, 232, 620, 250, 'The point of\nthe whole deck', 84, .96, 'hs-cream'), box(k, 56, 612, 540, 40, 'Your name, the date', 22, 1.4, 'hs-mint', serif)] },
      { ground: k.hex('hs-sheet'), boxes: [head(k, 56, 52, 1100, 130, 'One idea, said in\ntwo rows', 62, .98, 'hs-cream'), ...['The first thing', 'The second thing', 'The third thing'].flatMap((t, i) => [{ x: 56, y: 248 + i * 122, w: 1168, h: 1, fill: k.hex('mm-seam') }, box(k, 56, 270 + i * 122, 400, 44, t, 32, 1.15, 'hs-mint', serif), box(k, 480, 274 + i * 122, 744, 80, 'One plain sentence that says why it matters to the reader.', 24, 1.45, 'hs-cream', serif)])] },
      { ground: k.hex('hs-paper'), boxes: [photo(k, 'study-index-drawer', 640, 0, 640, 720), head(k, 56, 52, 560, 190, 'A picture, and\nwhat it proves', 62, .98, 'hs-paper-ink'), box(k, 56, 470, 520, 130, 'Two or three sentences at most. Say what changed, who it changed for and how you know.', 24, 1.45, 'hs-paper-ink', serif), box(k, 56, 640, 520, 30, 'Where the fact comes from', 16, 1.4, 'hs-mint-d', mono)] },
      { ground: k.hex('hs-sheet-green'), boxes: [head(k, 56, 200, 1168, 220, 'Keep the final say\non your best work.', 100, .96, 'hs-cream'), { x: 56, y: 480, w: 1168, h: 1, fill: k.hex('mm-seam') }, logo(k, 'on-dark', 56, 612, 260), box(k, 824, 616, 400, 40, 'mindmake.co', 22, 1.4, 'hs-mint', serif, 400, { align: 'right' })] },
    ],
  }),
  'social-post-1080x1350': (k) => ({
    width: 1080, height: 1350,
    slides: [
      { ground: k.hex('hs-paper'), boxes: [photo(k, 'study-prism-light', 0, 0, 1080, 720), head(k, 72, 774, 936, 230, 'One thought, set\nin two rows.', 112, .96, 'hs-paper-ink'), box(k, 72, 1026, 860, 110, 'One sentence that makes the reader want the rest.', 36, 1.35, 'hs-paper-ink', serif), logo(k, 'on-light', 72, 1236, 330)] },
      { ground: k.hex('hs-sheet'), boxes: [head(k, 72, 84, 936, 300, 'The answer,\nplainly.', 112, .96, 'hs-cream'), ...['First, what to do.', 'Then, what to check.', 'Last, what to keep.'].flatMap((t, i) => [{ x: 72, y: 470 + i * 210, w: 936, h: 1, fill: k.hex('mm-seam') }, box(k, 72, 510 + i * 210, 936, 60, t, 46, 1.2, 'hs-mint', serif), box(k, 72, 578 + i * 210, 860, 80, 'One plain sentence about it.', 34, 1.35, 'hs-cream', serif)]), logo(k, 'on-dark', 72, 1236, 330)] },
    ],
  }),
  ...Object.fromEntries(Object.keys(BANNERS).map((n) => [n, bannerSlides(n)])),
}

const email = {
  signature: (k) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font:400 16px/23px Newsreader,Georgia,'Times New Roman',serif;color:${k.hex('mm-fg', 'paper')}">
  <tr><td style="padding:0 0 10px;border-bottom:2px solid ${k.hex('mm-mint', 'paper')}"><span style="font-size:20px;line-height:26px">Your name</span><br><span style="color:${k.hex('mm-fg2', 'paper')}">Your role, mind/make</span></td></tr>
  <tr><td style="padding:10px 0 0"><a href="https://mindmake.co" style="color:${k.hex('mm-mint', 'paper')};text-decoration:none">mindmake.co</a><br><span style="color:${k.hex('mm-fg2', 'paper')}">AI can copy almost anything except your taste.</span></td></tr>
</table>`,
}

export default { page, css, small, book, art, slides, email }
