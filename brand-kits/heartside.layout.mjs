// Heartside's own pages. Each one is the brand's social card: a headline in ink, one burgundy line under it, the dog's square
// at the top right, and the thing the page is about below, out to both edges. A page that makes one point is burgundy.
const page = { width: 1080, height: 1350 }, M = 70
const css = () => `
.page{background:var(--hs-cream);color:var(--hs-ink);font:400 23px/1.42 var(--font-text);letter-spacing:-.015em}
.p{position:absolute}.s{font-size:19px;line-height:1.42}.q{color:var(--hs-body)}.b,b{font-weight:700}.bu{color:var(--hs-stamp)}.r{text-align:right}.c{text-align:center}
h1,h2,h3,.f{font-family:var(--font-headline);font-weight:700;letter-spacing:-.022em}
h1{font-size:104px;line-height:.95}h2{font-size:42px;line-height:1.05}h3{font-size:28px;line-height:1.14;letter-spacing:-.012em}
.two{font:700 50px/1.04 var(--font-headline);letter-spacing:-.012em;color:var(--hs-stamp)}
ul{list-style:none}li{padding:13px 0;border-top:1px solid var(--hs-line)}li:first-child{border-top:0;padding-top:0}p,li,span{text-wrap:pretty}.bal,.bal *{text-wrap:balance}
.on{background:var(--hs-stamp);color:var(--hs-on-stamp)}.on li{border-color:rgba(250,243,235,.3)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 24px;border-radius:6px;background:var(--hs-stamp);color:var(--hs-on-stamp);font:700 18px/1 var(--font-headline);letter-spacing:0;white-space:nowrap}
.btn.o{background:none;color:var(--hs-ink);box-shadow:inset 0 0 0 1.5px var(--hs-ink);min-height:48px}
.lt{background:var(--hs-paper);border-radius:6px;padding:30px 34px;box-shadow:var(--hs-shadow-note);font:400 27px/1.42 var(--font-headline);letter-spacing:0}.lt i{display:block;margin-top:14px;font-weight:700;color:var(--hs-stamp)}`

const at = (x, y, w, body, s = '', cls = '') => `<div class="p ${cls}" style="left:${x}px;top:${y}px;${w ? `width:${w}px;` : ''}${s}">${body}</div>`
const slab = (x, y, w, h, fill, s = '') => `<div class="p" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${fill};${s}"></div>`
/** The top of the social card. The words stop short of the mark, as they do there. */
const head = (k, title, two, { on = false, mark = true } = {}) => `${on ? slab(0, 0, 1080, 1350, 'var(--hs-stamp)') : ''}${at(M, 66, 780, `<h1 style="margin-left:-3px">${title}</h1>${two ? `<p class="two" style="margin-top:24px;${on ? 'color:var(--hs-on-stamp)' : ''}">${two}</p>` : ''}`, on ? 'color:var(--hs-on-stamp);background:var(--hs-stamp)' : '')}${mark ? at(878, 70, 132, k.mark('dog-mark', 'on-light', 'style="width:132px;height:132px"')) : ''}`
const list = (k, items, cls = '') => `<ul class="${cls}">${items.map((w) => `<li>${k.esc(w).replace(/`/g, '')}</li>`).join('')}</ul>`
const pic = (k, name) => k.pictures.find((p) => p.name === name)
/** How wide the book prints each picture, in pixels. The book uses copies of that size, so that it stays small enough to send. */
const small = () => Object.fromEntries([['painting-golden', 1024], ...['lab', 'frenchie', 'doodle', 'dachshund', 'shepherd'].map((d) => [`painting-${d}`, 560]), ...['portrait-held', 'portrait-home', 'mug-held', 'mug-plain', 'blanket-home', 'blanket-chair'].map((g) => [`gift-${g}`, 540]), ...['golden', 'doodle', 'frenchie'].map((d) => [`set-${d}`, 720]), ...['dachshund', 'lab', 'shepherd'].map((d) => [`set-${d}`, 540]),
  ['social-card-1080x1350', 760], ['end-card-1080x1920', 560], ['facebook-cover-1640x856', 1080], ['profile-picture-1080', 240], ['share-card-1200x630', 700]].map(([n, width]) => [n, { width, on: '#FBF6F1' }]))
/** A picture from the kit, cut to a box. "y" is how far down the picture the box looks, as a share. */
const photo = (k, name, x, y, w, h, { from = 0.4, round = 0 } = {}) => `<img class="p" src="${k.small(name)}" alt="${k.esc(pic(k, name).alt)}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;object-fit:cover;object-position:50% ${from * 100}%;border-radius:${round}px">`
const day = (d) => `${Number(d.slice(8))} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`
const DOGS = [['golden', 'Painterly'], ['lab', 'Cinematic'], ['frenchie', 'Comic book'], ['doodle', 'Vintage screenprint'], ['dachshund', 'Fine ink drawing'], ['shepherd', 'Cut-paper collage']]
const usd = (k, name) => k.colours.find((c) => c.name === `hs-${name}`)

const front = (k) => `${at(M, 62, 790, '<h1 style="font-size:152px;margin-left:-5px">Heartside</h1><p class="two" style="font-size:68px;margin-top:10px">The brand book</p>')}${at(878, 70, 132, k.mark('dog-mark', 'on-light', 'style="width:132px;height:132px"'))}
    ${photo(k, 'painting-golden', 0, 330, 1080, 1020, { from: 0.28 })}`
const hello = (k) => `${head(k, 'A gift from<br>your dog', 'to the person it loves')}
    ${at(M, 392, 940, k.esc(k.is), 'font-size:31px;line-height:1.36')}
    ${photo(k, 'set-golden', 0, 560, 540, 790, { from: 0.5 })}
    ${slab(540, 560, 540, 790, 'var(--hs-stamp)')}
    ${at(590, 612, 430, `<h2>Is this look live?</h2><p style="margin-top:18px">${k.esc(k.recipe.look.guests)}</p>`, 'color:var(--hs-on-stamp);background:var(--hs-stamp)')}
    ${at(590, 1236, 430, `Made ${day(k.date).replace(/ /g, '&nbsp;')}`, 'color:var(--hs-on-stamp);background:var(--hs-stamp)', 's')}`
const words = (k) => { const note = (x, y, w, t, dog) => at(x, y, w, `${t}<i>Love, ${dog}</i>`, '', 'lt')
    return `${head(k, 'Warm first,', 'and funny second')}
    ${at(M, 330, 440, `<h3>Who it is for</h3><div style="margin-top:12px">${list(k, k.words.who)}</div>`)}
    ${at(570, 330, 440, `<h3>How it speaks</h3><div style="margin-top:12px">${list(k, k.words.voice.slice(3))}</div>`)}
    ${slab(0, 800, 1080, 550, 'var(--hs-blush)')}
    ${at(M, 842, 430, `<h2>The dog’s note</h2><div style="margin-top:18px">${list(k, k.words.voice.slice(0, 3)).replace(/<li>/g, '<li style="border-color:rgba(18,16,16,.18)">')}</div>`, 'background:var(--hs-blush)')}
    ${note(552, 838, 458, 'I wait by the door so I’m the first thing you see. Our walks are my favorite thing on the calendar.', 'Maple')}
    ${note(552, 1122, 458, 'I took your side of the bed, and I’ve filed the paperwork.', 'Bao')}` }

const book = {
  cover: (k) => [front(k), hello(k), words(k)],
  logo: (k) => { const dog = k.marks.find((m) => m.thing === 'dog-mark'), buddy = k.marks.find((m) => m.thing === 'buddy'), W = k.words.logo
    return [`${head(k, 'The mark is a<br>dog with a letter', null, { mark: false })}
    ${slab(0, 330, 1080, 560, 'var(--hs-stamp)')}${at(290, 350, 500, k.mark('dog-mark', 'on-light', 'style="width:500px;height:500px"'), 'padding-top:10px')}
    ${at(M, 932, 440, list(k, [W[0], W[1], W[2]]))}${at(570, 932, 440, list(k, [W[3], W[4], W[5]]))}`,
    `${head(k, 'The dog mark', 'with room, and whole')}
    ${slab(0, 356, 1080, 380, 'var(--hs-paper)')}
    ${at(M, 396, 300, `<div style="display:inline-block;padding:50px;line-height:0;outline:1.5px dashed var(--hs-ink)">${k.mark('dog-mark', 'on-light', 'style="width:200px;height:200px"')}</div>`)}
    ${at(430, 396, 580, `<h3>Clear space</h3><p style="margin-top:8px">${k.esc(dog.clearSpace.text)}</p><h3 style="margin-top:26px">The least size</h3><p style="margin-top:8px">${k.esc(dog.smallest.text)}</p>`)}
    ${at(M, 772, 940, `<div style="display:flex;align-items:end;gap:44px">${[132, 64, 44, 36].map((s) => `<div class="s"><div>${k.mark('dog-mark', 'on-light', `style="width:${s}px;height:${s}px;border-radius:${s < 60 ? 6 : 0}px"`)}</div><p style="margin-top:8px">${s}</p></div>`).join('')}${[['favicon-32.png', 32], ['favicon-16.png', 16]].map(([n, s]) => `<div class="s"><img src="${k.icons.find((i) => i.name === n).url}" alt="The icon file at ${s} pixels" style="width:${s}px;height:${s}px"><p style="margin-top:8px">${s}, icon file</p></div>`).join('')}</div>`)}
    ${slab(0, 1000, 1080, 350, 'var(--hs-stamp)')}
    ${at(M, 1040, 940, `<h2>The older logo</h2><p style="margin-top:16px;font-size:26px">${k.esc(W[6])}</p>`, 'color:var(--hs-on-stamp);background:var(--hs-stamp)')}`,
    `${head(k, 'Buddy, <br>the guide', 'in the shop, and never the logo')}
    ${slab(0, 1010, 1080, 340, 'var(--hs-blush)')}
    ${at(300, 526, 484, k.mark('buddy', 'on-light', 'style="width:484px;height:484px;display:block"'))}
    ${slab(0, 1007, 1080, 3, 'var(--hs-ink)')}
    ${at(M, 1052, 440, `<p>${k.esc(k.words.components[4])}</p>`, 'background:var(--hs-blush)')}${at(570, 1052, 440, `<p>${k.esc(k.words.components[5])}</p><p style="margin-top:12px">${k.esc(buddy.clearSpace.text)} ${k.esc(buddy.smallest.text)}</p>`, 'background:var(--hs-blush)')}`] },
  colours: (k) => { const tile = (n, x, y, w, h, dark, edge) => { const c = usd(k, n), t = c.themes[0]; return `<div class="p" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${t.hex};${edge ? 'box-shadow:inset 0 0 0 1px var(--hs-line);' : ''}"></div>${at(x ? x + 30 : M, y + 22, x ? w - 52 : w - M - 22, `<b class="f" style="font-size:27px;letter-spacing:-.01em">${c.name}</b><br><span class="s">${t.hex}<br>${t.rgb}</span>${h > 150 ? `<p class="s bal" style="margin-top:10px">${k.esc(c.usage)}</p>` : ''}`, `line-height:1.3;color:${dark ? 'var(--hs-on-stamp)' : 'var(--hs-ink)'};background:${t.hex}`)}` }
    return [`${head(k, 'One strong<br>color', null)}
    ${at(M, 288, 940, k.esc(k.words.colour[0]), 'font-size:28px', 'bal')}
    ${tile('stamp', 0, 386, 1080, 330, 1)}
    ${tile('cream', 0, 716, 540, 230, 0, 1)}${tile('ink', 540, 716, 540, 230, 1)}
    ${tile('on-stamp', 0, 946, 540, 200, 0, 1)}${tile('buy-hover', 540, 946, 540, 200, 1)}
    ${at(M, 1180, 940, `${k.esc(k.words.colour[1])} ${k.esc(k.words.colour[4])}`)}`,
    `${head(k, 'The quiet ones', 'stay out of the way')}
    ${tile('paper', 0, 316, 540, 200, 0, 1)}${tile('white', 540, 316, 540, 200, 0, 1)}
    ${tile('blush', 0, 516, 540, 220, 0)}${tile('night', 540, 516, 540, 220, 1)}
    ${tile('body', 0, 736, 540, 200, 1)}${tile('muted', 540, 736, 540, 200, 1)}
    ${tile('chestnut', 0, 936, 540, 214, 1)}${tile('line', 540, 936, 540, 214, 0)}
    ${tile('disabled', 0, 1150, 540, 200, 0)}${tile('pencil', 540, 1150, 540, 200, 0)}`,
    `${head(k, 'What goes<br>on what', null)}
    ${at(M, 286, 940, k.esc(k.uses.rule.text), 'font-size:28px', 'bal')}
    ${at(M, 392, 440, '<h3>A page</h3><p class="s q" style="margin-top:6px">Cream, with ink words. Burgundy for the second line and the main button.</p>')}
    ${at(570, 388, 440, '<p class="f" style="font-size:38px;line-height:1.05">Best thing you do together?</p><p style="margin-top:16px"><span class="btn">Make one for my dog</span></p>')}
    ${slab(0, 588, 1080, 170, 'var(--hs-stamp)')}${at(M, 620, 440, '<h3>One short message</h3><p class="s" style="margin-top:6px">Burgundy, with cream words.</p>', 'color:var(--hs-on-stamp);background:var(--hs-stamp)')}${at(570, 626, 440, '<p class="f" style="font-size:44px;line-height:1.02">Your dog’s gift for you.</p>', 'color:var(--hs-on-stamp);background:var(--hs-stamp)')}
    ${slab(0, 758, 1080, 160, 'var(--hs-paper)')}${at(M, 786, 440, '<h3>The dog’s note</h3><p class="s q" style="margin-top:6px">Paper, with ink words and a burgundy name.</p>', 'background:var(--hs-paper)')}${at(570, 790, 440, '<p style="font:400 25px/1.35 var(--font-headline);letter-spacing:0">Wherever you go, I go. <i class="bu" style="font-weight:700">Love, Juno</i></p>', 'background:var(--hs-paper)')}
    ${slab(0, 918, 1080, 120, 'var(--hs-blush)')}${at(M, 942, 440, '<h3>What a customer says</h3><p class="s" style="margin-top:4px">In the help chat. Blush, with ink words.</p>', 'background:var(--hs-blush)')}${at(570, 956, 440, 'She steals my side of the bed.', 'background:var(--hs-blush)')}
    ${slab(0, 1038, 1080, 90, 'var(--hs-night)')}${at(M, 1064, 440, '<h3>The shipping strip</h3>', 'color:var(--hs-cream);background:var(--hs-night)')}${at(570, 1070, 440, 'Free US shipping on every order.', 'font:400 21px/1.3 var(--font-paperwork);letter-spacing:0;color:var(--hs-cream);background:var(--hs-night)')}
    ${at(M, 1160, 940, `<div style="display:grid;grid-template-columns:repeat(7,1fr);column-gap:14px">${Object.entries(k.jobs).map(([j, n]) => `<div class="s" style="font-size:17px;line-height:1.25"><div style="height:44px;border-radius:6px;background:${k.hex(n)};box-shadow:inset 0 0 0 1px var(--hs-line)"></div><p style="margin-top:8px"><b>${j[0].toUpperCase()}${j.slice(1)}</b></p><p class="q">${n}</p></div>`).join('')}</div>`)}`] },
  type: (k) => { const s = (n) => k.styles.find((x) => x.name === n), say = (n) => { const x = s(n), ph = k.phones.get(n), z = (v) => k.whole(v); return `<p class="s q" style="margin-top:8px"><b>${n}</b>, ${z(x.fontSize)}${/px$/.test(x.lineHeight) ? ` on ${x.lineHeight}` : ` at ${x.lineHeight}`}, weight ${x.fontWeight}. ${ph ? `${z(ph.fontSize)}${ph.lineHeight !== x.lineHeight ? `${/px$/.test(ph.lineHeight) ? ' on' : ' at'} ${ph.lineHeight}` : ''} on a phone.` : 'The same on a phone.'}</p>` }
    const row = (y, n, body) => at(M, y, 940, `<div>${body}</div>${say(n)}`)
    return [`${head(k, 'Brygada 1918', 'for what matters')}
    ${at(M, 310, 940, k.esc(k.words.type[0]), 'font-size:28px', 'bal')}
    ${row(426, 'first-headline', '<span class="first-headline">Your dog loves you too.</span>')}
    ${row(576, 'page-headline', '<span class="page-headline">Best thing you do together?</span>')}
    ${row(696, 'second-line', '<span class="second-line bu">Terrible at shopping, though.</span>')}
    ${row(810, 'gift-name', '<span class="gift-name">Your Dog’s Portrait</span>')}
    ${row(910, 'button', '<span class="btn">Make one for my dog</span>')}
    ${row(1036, 'note', '<span class="note">I took your side of the bed to keep it warm.</span>')}
    ${row(1130, 'price', '<span class="price">A price</span>')}
    ${at(M, 1240, 940, 'These are true sizes in a window 1440 pixels wide, made for a computer. On a card 1080 pixels wide, a headline is 134 pixels and the line under it 68.', '', 's q')}`,
    `${head(k, 'Karla', 'for everything you read')}
    ${at(M, 316, 940, k.esc(k.words.type[1]), 'font-size:28px')}
    ${row(410, 'reading', '<span class="reading" style="font-size:24px;line-height:1.3">Pick up to two. We paint them in.</span>')}
    ${row(500, 'choice', '<span class="choice" style="font-size:21px;line-height:1.3">Your side of the bed</span>')}
    ${row(590, 'label', '<span class="label" style="font-size:19.5px;line-height:1.3">Dog’s name</span>')}
    ${row(676, 'small', '<span class="small" style="font-size:19.5px;line-height:1.3">Heartside is a Mindmaker LLC company. Mindmaker Ltd in the UK.</span>')}
    ${slab(0, 790, 1080, 230, 'var(--hs-night)')}
    ${at(M, 826, 940, `<span style="font:400 52px/1.1 var(--font-paperwork);letter-spacing:-.03em">Courier Prime</span><p style="margin-top:14px">${k.esc(k.words.type[2])}</p><p class="s" style="margin-top:6px"><b>paperwork</b>, 13px at 1.3, weight 400. The same on a phone.</p>`, 'color:var(--hs-on-stamp);background:var(--hs-night)')}
    ${at(M, 1056, 440, list(k, k.words.type.slice(3, 5)))}${at(570, 1056, 440, list(k, [k.words.type[5], 'The four samples in Karla are drawn half as large again as they are on a page.']))}`] },
  shape: (k) => { const v = (n) => k.spacing.find((x) => x.name === n).value, rows = ['hs-button', 'hs-button-steps', 'hs-field', 'hs-button-sm', 'hs-touch', 'hs-strip', 'hs-gap-lg', 'hs-gutter', 'hs-gap', 'hs-gap-md', 'hs-gap-sm']
    return `${head(k, 'Words above,', 'the painting below')}
    ${at(M, 330, 400, `<div style="width:400px;height:500px;background:var(--hs-cream);box-shadow:0 0 0 1.5px var(--hs-line);position:relative;overflow:hidden"><div style="position:absolute;left:26px;top:26px" class="f"><span style="font-size:46px;line-height:.95;display:block">Your dog<br>loves you too.</span><span class="bu" style="font-size:25px;display:block;margin-top:6px">Terrible at shopping, though.</span></div><div style="position:absolute;right:26px;top:26px">${k.mark('dog-mark', 'on-light', 'style="width:49px;height:49px;display:block"')}</div><img alt="${k.esc(pic(k, 'painting-lab').alt)}" src="${k.small('painting-lab')}" style="position:absolute;left:0;top:176px;width:400px;height:324px;object-fit:cover;object-position:50% 16%"></div>`)}
    ${at(520, 326, 490, list(k, k.words.layout, 'bal'), 'font-size:21px;line-height:1.38')}
    ${slab(0, 862, 1080, 488, 'var(--hs-paper)')}
    ${at(M, 888, 440, `<h3>Sizes</h3>${rows.map((n) => `<div style="display:flex;align-items:center;gap:14px;height:33px;font-size:19px"><span style="width:${v(n)};height:18px;background:var(--hs-stamp);border-radius:2px"></span><b>${n}</b> ${v(n)}</div>`).join('')}`, 'background:var(--hs-paper)')}
    ${at(570, 888, 440, `<h3>Corners and shadows</h3><div style="display:flex;gap:24px;margin-top:14px"><div style="width:130px;height:84px;background:var(--hs-white);border:1.5px solid var(--hs-ink);border-radius:6px;display:grid;place-items:center" class="s">6px</div><div style="width:130px;height:84px;background:var(--hs-white);box-shadow:0 0 0 1px var(--hs-line);border-radius:8px;display:grid;place-items:center" class="s">8px</div></div><div class="s" style="margin-top:20px">${list(k, ['A shadow is only for the dog’s note, and for a line Buddy says.', ...k.words.motion])}</div>`, 'background:var(--hs-paper)')}` },
  pictures: (k) => { const W = k.words.pictures, two = (names, y, h, from) => names.map((n, i) => photo(k, n, i * 540, y, 540, h, { from })).join('')
    return [`${head(k, 'Six dogs,', 'six ways to paint one')}
    ${DOGS.map(([d, style], i) => { const x = (i % 3) * 360, y = 306 + Math.floor(i / 3) * 522; return `${photo(k, `painting-${d}`, x, y, 360, 460, { from: d === 'shepherd' ? 0.45 : 0.3 })}${at(x + 20, y + 470, 330, `<b class="f" style="font-size:25px;letter-spacing:-.01em">${style}</b>`)}` }).join('')}`,
    `${head(k, 'The gifts', 'one at a time')}
    ${['gift-portrait-held', 'gift-mug-held', 'gift-blanket-home', 'gift-portrait-home', 'gift-mug-plain', 'gift-blanket-chair'].map((n, i) => photo(k, n, (i % 3) * 360, 306 + Math.floor(i / 3) * 360, 360, 360, { from: 0.5 })).join('')}
    ${at(M, 1060, 440, list(k, [W[0], W[2]]))}${at(570, 1060, 440, list(k, [W[4], W[3]]))}`,
    `${head(k, 'Three gifts', 'of one dog')}
    ${['set-doodle', 'set-frenchie', 'set-dachshund', 'set-lab', 'set-shepherd'].map((n, i) => (i < 2 ? photo(k, n, i * 540, 306, 540, 520) : photo(k, n, (i - 2) * 360, 826, 360, 380))).join('')}
    ${at(M, 1234, 940, k.esc(W[1]))}`] },
  pieces: (k) => { const C = k.words.components, line = (y, t, say, body, h = 0) => `${slab(M, y, 940, 1, 'var(--hs-line)')}${at(M, y + 22, 320, `<h3>${t}</h3><p class="s q" style="margin-top:6px">${say}</p>`)}${at(430, y + 24, 580, body)}`
    const E = '#CDBFB4', field = (label, val, err) => `<div data-over="1" style="position:relative;margin-top:12px"><span style="position:absolute;left:16px;top:-14px;padding:0 6px;background:var(--hs-cream);font-size:19px;line-height:24px;font-weight:600;color:var(--hs-muted)">${label}</span><div style="height:78px;box-shadow:inset 0 0 0 2px ${E};border-radius:8px;background:var(--hs-white);display:flex;align-items:center;padding:0 22px;font-size:23px;${val ? '' : 'color:var(--hs-muted)'}">${val || 'Type their name'}</div>${err ? `<p style="font-size:20px;line-height:28px;color:var(--hs-stamp);margin-top:6px">${err}</p>` : ''}</div>`
    const row = (t, on) => `<div style="min-height:78px;border:2px solid ${on ? 'var(--hs-stamp)' : '#E6DCD3'};background:${on ? '#FBEFF2' : 'var(--hs-white)'};border-radius:8px;display:flex;align-items:center;justify-content:space-between;padding:0 22px;font-size:23px;margin-bottom:12px">${t}<span style="width:28px;height:28px;border-radius:50%;border:${on ? '8px solid var(--hs-stamp)' : `3px solid ${E}`}"></span></div>`
    const btn = (t, st = '') => `<span class="btn" style="font-size:25px;min-height:76px;padding:0 34px;border-radius:8px;${st}">${t}</span>`, half = k.asides[0]
    return [`${head(k, 'The pieces', 'a page is made of')}
    ${line(318, 'Buttons', 'One burgundy button on a screen. It is the next step towards the gift.', `<div style="display:flex;gap:22px;align-items:center">${btn('Make one for my dog')}${btn('Upload', 'background:none;color:var(--hs-ink);box-shadow:inset 0 0 0 2px var(--hs-ink);min-height:68px')}</div>`)}
    ${line(476, 'A field', 'The label stands in the edge. What is missing stands under it, in burgundy.', `<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">${field('Dog’s name', 'Maple')}${field('Dog’s name', '', 'Type a name to go on.')}</div>`)}
    ${line(658, 'A row to choose', 'The answer that is chosen has a burgundy edge.', row('Your side of the bed', 1) + row('The couch'))}
    ${line(890, 'Small choices', 'For a set of short answers.', `<div style="display:flex;gap:12px;flex-wrap:wrap">${['Walks', 'Morning coffee', 'Movie nights', 'Naps', 'Car rides'].map((t, i) => `<span style="height:62px;border:2px solid ${i === 1 ? 'var(--hs-stamp)' : E};background:${i === 1 ? '#FBEFF2' : 'var(--hs-white)'};border-radius:11px;display:inline-flex;align-items:center;padding:0 22px;font-size:20px;font-weight:500">${t}</span>`).join('')}</div>`)}
    ${slab(0, 1070, 1080, 280, 'var(--hs-paper)')}${at(M, 1100, 440, list(k, [C[1], C[2]]), 'background:var(--hs-paper)', 's bal')}${at(570, 1100, 440, list(k, [C[3], 'Everything on this page is drawn about 1.4 times its size.']), 'background:var(--hs-paper)', 's bal')}`,
    `${head(k, 'The dog speaks,', 'and so does Buddy')}
    ${at(M, 330, 540, 'I sit with you at coffee in case the toast needs supervising. I take you on walks for your health, and I accept no thanks.<i>Love, Bao</i>', 'font-size:34px;line-height:1.4;padding:44px 48px', 'lt')}
    ${at(660, 340, 350, '<h3>The note</h3><p class="q" style="margin-top:8px">On paper, in Brygada 1918 at its ordinary weight. The name at the end is bold, italic and burgundy.</p>')}
    ${slab(0, 760, 1080, 590, 'var(--hs-white)')}
    ${at(M, 800, 210, k.mark('buddy', 'on-light', 'style="width:210px;height:210px;display:block"'))}
    ${at(310, 830, 480, 'Best thing you do together?', 'background:var(--hs-paper);box-shadow:var(--hs-shadow-bubble),0 0 0 1px var(--hs-line);border-radius:6px;padding:20px 26px;font-size:28px;color:var(--hs-body)')}
    ${at(530, 940, 480, 'Our walks, every morning.', 'background:var(--hs-blush);border-radius:6px;padding:20px 26px;font-size:28px')}
    ${at(M, 1050, 440, '<h3>The help chat</h3><p class="q" style="margin-top:8px">Buddy speaks on paper, from the left. The customer answers on blush, from the right. No line is longer than most of the width.</p>', 'background:var(--hs-white)')}
    ${at(570, 1050, 440, `<h3>The steps of making a gift</h3><p class="q" style="margin-top:8px">These colors are for the shop’s own steps, and for nothing else.</p><div class="s" style="margin-top:10px;display:grid;grid-template-columns:28px 1fr 120px;gap:4px 14px;align-items:center">${half.colours.map((c) => { const hex = c.themes ? c.themes[0].hex : c.hex; return `<i style="width:28px;height:20px;border-radius:4px;background:${hex};box-shadow:0 0 0 1px var(--hs-line)"></i><span>${{ outline: 'An edge', 'outline-strong': 'A field’s edge', 'accent-tint': 'Behind what is chosen', help: 'A line of help', label: 'A field’s label' }[c.name] ?? c.name}</span><span>${hex}</span>` }).join('')}</div>`, 'background:var(--hs-white)')}`] },
  channel: (k) => { const c = (n) => k.channel.find((x) => x.name === n), show = (n, x, y, w, o = '') => { const i = c(n); return `<img class="p" src="${k.small(n)}" alt="${k.esc(i.where)}" style="left:${x}px;top:${y}px;width:${w}px;height:${Math.round((w * i.height) / i.width)}px;${o}">` }
    const cap = (n, t, s) => `<h3>${t}</h3><p class="s q" style="margin-top:6px">${{ live: 'In use today.', approved: 'Approved.', proposed: 'Proposed.' }[c(n).status]} ${c(n).width} by ${c(n).height}. ${s}</p>`
    return [`${head(k, 'A post,', 'and the end of a film')}
    ${show('social-card-1080x1350', M, 326, 500, 'box-shadow:0 0 0 1px var(--hs-line)')}${show('end-card-1080x1920', 640, 326, 370)}
    ${at(M, 976, 500, cap('social-card-1080x1350', 'The social card', 'The headline takes two lines, and stops short of the mark. The burgundy line takes one. The picture runs off the bottom.'))}
    ${at(640, 1010, 370, cap('end-card-1080x1920', 'The end card', 'Its words stand clear of the buttons the apps lay over a film. It says “Link in bio”, so keep it for when the shop is open.'))}
    ${at(M, 1220, 940, 'Both dogs are examples. The shop is closed, so neither may be posted with a link to it yet.', '', 's q')}`,
    `${head(k, 'Profiles', 'and shared links')}
    ${show('facebook-cover-1640x856', 0, 316, 1080, 'box-shadow:0 0 0 1px var(--hs-line)')}
    ${at(M, 900, 440, cap('facebook-cover-1640x856', 'The Facebook cover', 'The one on the page today is in the earlier look.'))}
    ${show('profile-picture-1080', 570, 904, 116, 'border-radius:50%')}${at(710, 900, 300, cap('profile-picture-1080', 'The profile picture', 'Instagram, Facebook and TikTok.'))}
    ${show('share-card-1200x630', M, 1060, 440, 'box-shadow:0 0 0 1px var(--hs-line)')}${at(570, 1064, 440, cap('share-card-1200x630', 'The share card', 'For a link to the shop, once it is open in this look.'))}`] },
  templates: (k) => { const T = (n) => k.templates.find((x) => x.name === n)
    const mini = (n, i, x, y, w) => { const { slides: deck } = T(n), s = w / deck.width, body = k.slidePages({ ...deck, slides: [deck.slides[i]] })[0].replace(/<section class="page" style="/, `<div style="position:absolute;left:0;top:0;width:${deck.width}px;height:${deck.height}px;transform-origin:0 0;transform:scale(${s});letter-spacing:0;`).replace(/<\/section>$/, '</div>').replace(/src="[^"]*" alt="([^"]*)"/g, (_, alt) => `src="${alt === 'Heartside' ? k.mark('dog-mark', 'on-light').match(/src="([^"]*)"/)[1] : k.small(k.pictures.find((p) => k.esc(p.alt) === alt).name)}" alt="${alt}"`); return `<div class="p" style="left:${x}px;top:${y}px;width:${w}px;height:${Math.round(deck.height * s)}px;box-shadow:0 0 0 1px var(--hs-line);overflow:hidden;contain:strict" data-over="1">${body}</div>` }
    const cap = (x, y, w, t, s) => at(x, y, w, `<h3 style="font-size:24px">${t}</h3><p class="s q">${s}</p>`)
    return `${head(k, 'Templates', 'to put your words in')}
    ${at(M, 316, 940, 'All of them are proposed. Install the files in <b>fonts</b> first, then open one and type over the words. The note under each slide says how many letters fit on a line. They are made for PowerPoint, and so far tested only in LibreOffice.')}
    ${cap(M, 446, 300, 'A post', '1080 by 1350')}${mini('social-card-1080x1350', 0, M, 516, 260)}
    ${cap(360, 446, 200, 'An end card', '1080 by 1920')}${mini('end-card-1080x1920', 0, 360, 516, 183)}
    ${cap(573, 446, 200, 'One page', 'A4, upright')}${mini('one-pager', 0, 573, 516, 230)}
    ${cap(833, 446, 200, 'Two more', 'Wide pictures')}${mini('share-card-1200x630', 0, 833, 516, 177)}${mini('facebook-cover-1640x856', 0, 833, 632, 177)}
    ${cap(M, 890, 700, 'A short deck', 'Seven slides, 1600 by 900')}${[0, 1, 2, 3, 4, 5, 6].map((i) => mini('deck', i, M + (i % 4) * 239, 962 + Math.floor(i / 4) * 146, 223)).join('')}` },
  rules: (k) => `${head(k, 'Do, and never', null, { on: true })}
    ${at(M, 250, 700, '<h2>Do</h2>', 'color:var(--hs-on-stamp);background:var(--hs-stamp)')}
    ${at(M, 312, 940, list(k, k.words.do), 'font-size:28px;background:var(--hs-stamp);color:var(--hs-on-stamp)', 'on')}
    ${at(M, 752, 700, '<h2>Never</h2>', 'color:var(--hs-on-stamp);background:var(--hs-stamp)')}
    ${at(M, 814, 940, list(k, k.words.never), 'font-size:28px;background:var(--hs-stamp);color:var(--hs-on-stamp)', 'on')}`,
}

// The templates: boxes that PowerPoint can edit, at the social card's own measures.
const text = (k, x, y, w, h, t, size, o = {}) => ({ x, y, w, h, text: t, size, line: 1.35, letters: -0.015, face: k.face('Karla', o.bold ? 700 : 400), colour: k.hex(o.ink ?? 'hs-body'), ...o })
const big = (k, x, y, w, h, t, size, o = {}) => ({ x, y, w, h, text: t, size, line: 0.95, letters: -0.022, face: k.face('Brygada 1918', 700), colour: k.hex(o.ink ?? 'hs-ink'), ...o })
const two = (k, x, y, w, h, t, size, o = {}) => big(k, x, y, w, h, t, size, { line: 1.06, letters: -0.008, ink: 'hs-stamp', ...o })
const fill = (x, y, w, h, c, o = {}) => ({ x, y, w, h, fill: c, ...o })
const dog = (k, x, y, w) => ({ x, y, w, h: w, picture: k.picture('logos/heartside-dog-mark-on-light-256w.png'), alt: 'Heartside', name: 'Mark' })
const dogBig = (k, x, y, w) => ({ x, y, w, h: w, picture: k.picture('logos/heartside-dog-mark-on-light-1254w.png'), alt: 'Heartside', name: 'Mark' })
/** The screenprint has the pale edge of a print all round it, which is cut off here.
 * A picture cut to a box. "from" is how much of what is cut comes off the top. */
const art = (k, name, x, y, w, h, from = 0.4) => { const p = pic(k, name), want = w / h, is = p.width / p.height, edge = name === 'painting-doodle' ? 0.036 : 0, across = want > is ? 1 - 2 * edge : ((1 - 2 * edge) * want) / is, down = (across * is) / want, left = (1 - across) / 2, top = edge + (1 - 2 * edge - down) * from, crop = [left, top, left, 1 - top - down]; return { x, y, w, h, picture: k.picture(`Imagery/${p.web}`), alt: p.alt, crop, name: 'Picture' } }
const SWAP = 'To change the picture, right-click it, choose Change Picture, and take one from Imagery. It keeps its shape. The dogs in Imagery are examples: never call one a customer’s.'
const CLOSED = 'The shop is closed, so nothing made from this may send a person to it yet.'
/** While the shop is closed nothing says where to go. Each note gives today's approved words and where they go back. */
const LATER = (words, where) => `Leave this line out until the shop is open. When it opens, put back: “${words}” ${where}.`
const HEAD = 'Break the headline into two lines of about the same length. When a line has more letters than the first length below, start at the next size down: the sizes that were tried are below, and the space between the lines follows by itself.'
const share = (k) => [art(k, 'painting-golden', 640, 0, 560, 630, 0.3), dog(k, 60, 56, 96), big(k, 58, 236, 560, 176, 'Your dog\nloves you too.', 88, { title: true, anchor: 'bottom', smaller: [47, 39, 32] }), two(k, 60, 430, 560, 100, 'Terrible at shopping, though.', 40, { smaller: [24] })]
const cover = (k) => [art(k, 'painting-doodle', 900, 0, 740, 856, 0.26), dog(k, 120, 176, 116), big(k, 117, 330, 760, 238, 'Your dog\nloves you too.', 124, { title: true, anchor: 'bottom', smaller: [64, 51, 42] }), two(k, 120, 598, 760, 110, 'Terrible at shopping, though.', 54, { smaller: [32] })]

const slides = {
  'social-card-1080x1350': (k) => ({ width: 1080, height: 1350, slides: [{ ground: k.hex('hs-cream'), notes: `Change the headline, the burgundy line and the picture. The headline is one color, and the burgundy line stays by itself under it. ${HEAD} Business headlines are plain, warm and true. ${SWAP} ${CLOSED} Save the slide as a PNG, 1080 by 1350 pixels.`, boxes: [big(k, M, 70, 790, 244, 'Your dog\nloves you too.', 126, { title: true, anchor: 'bottom', smaller: [66, 54, 44] }), two(k, M + 3, 342, 940, 96, 'Terrible at shopping, though.', 68, { smaller: [34] }), dog(k, 878, 70, 132), art(k, 'gift-portrait-held', 0, 450, 1080, 900, 0)] }] }),
  'end-card-1080x1920': (k) => ({ width: 1080, height: 1920, slides: [{ ground: k.hex('hs-stamp'), notes: `Change the headline and the picture. ${HEAD} Leave the lower part empty, because the apps lay their buttons and captions over it. The words are never lower than they are here. ${LATER('Link in bio', 'under the headline, at the left, level with the middle of the mark, in Brygada 1918 SemiBold, size 40, in the same cream')} ${SWAP} ${CLOSED} Save the slide as a PNG, 1080 by 1920 pixels.`, boxes: [art(k, 'painting-doodle', 0, 0, 1080, 750, 0.14), big(k, 120, 790, 780, 252, 'Your dog’s\ngift for you.', 128, { line: 0.977, ink: 'hs-on-stamp', title: true, anchor: 'bottom', smaller: [65, 54, 44] }), dogBig(k, 696, 1054, 124)] }] }),
  deck: (k) => { const W = 1600, H = 900, cream = k.hex('hs-cream'), burg = k.hex('hs-stamp'), pale = { ink: 'hs-on-stamp' }, T = (t, o) => big(k, 77, 66, 1200, 100, t, 84, { title: true, ...o })
    return { width: W, height: H, slides: [
      { ground: cream, notes: `Change the headline, the burgundy line and the picture. ${HEAD} ${SWAP} ${CLOSED}`, boxes: [art(k, 'painting-golden', 920, 0, 680, H, 0.2), dog(k, 80, 76, 132), big(k, 76, 300, 820, 246, 'Your dog\nloves you too.', 128, { title: true, anchor: 'bottom', smaller: [69, 57, 46] }), two(k, 80, 580, 820, 130, 'Terrible at shopping, though.', 56, { smaller: [34] }), text(k, 80, 780, 820, 50, 'Heartside', 34, { bold: true, ink: 'hs-ink' })] },
      { ground: cream, notes: `Change the headline, the three names and the three lines under them. ${SWAP} The pictures are drawn by computer and show how a gift is meant to look. Never show a gift with words on it.`, boxes: [T('One photo, three gifts'), ...[['gift-mug-held', 'A mug', 'Painted all the way around.'], ['gift-blanket-home', 'A blanket', 'Covered in one dog.'], ['gift-portrait-held', 'A portrait', 'With a frame, or without one.']].flatMap(([p, t, s], i) => [art(k, p, 80 + i * 490, 210, 460, 460, 0.5), big(k, 80 + i * 490, 696, 460, 56, t, 44, { line: 1.1 }), text(k, 80 + i * 490, 754, 460, 80, s, 28)])] },
      { ground: burg, notes: 'One short message on burgundy, and nothing else. Change the headline. Use a burgundy slide once or twice in a deck.', boxes: [big(k, 74, 196, 1440, 520, 'The gift is from the dog,\nto the person it loves.', 132, { ...pale, title: true, line: 1 }), dogBig(k, 80, 660, 160)] },
      { ground: cream, notes: 'Change the note and the name. The dog is speaking: “I” is the dog and “you” is the person. No exclamation marks. Sign it “Love,” and the dog’s name. Maple is an example dog.', boxes: [T('It comes with a note', {}), text(k, 80, 250, 480, 300, 'A short note in the dog’s own voice comes in the box, and as a free digital card.', 34, { ink: 'hs-ink' }), fill(640, 210, 880, 580, k.hex('hs-paper'), { name: 'The note' }), { ...text(k, 710, 276, 740, 330, 'I wait by the door so I’m the first thing you see. Our walks are my favorite thing on the calendar.', 46), face: k.face('Brygada 1918', 400), letters: 0, line: 1.4, colour: k.hex('hs-ink'), on: k.hex('hs-paper') }, { ...text(k, 710, 660, 740, 70, 'Love, Maple', 46), face: k.face('Brygada 1918', 700, 'italic'), letters: 0, line: 1.2, colour: burg, on: k.hex('hs-paper') }] },
      { ground: cream, notes: 'Six paintings of six example dogs, and the name of each style. Change the headline only. Do not call a dog a customer’s.', boxes: [T('Six ways to paint a dog'), ...DOGS.flatMap(([d, s], i) => [art(k, `painting-${d}`, 80 + i * 244, 210, 220, 420, 0.3), text(k, 80 + i * 244, 650, 220, 90, s, 26, { bold: true, ink: 'hs-ink', still: true, line: 1.2 })])] },
      { ground: cream, notes: `Change the three steps. They say what the new shop does. Never say that a person checks every order, and never promise a delivery date. ${CLOSED}`, boxes: [T('How it works', { w: 900 }), ...[['Add one clear photo', 'One photo of the dog is enough.'], ['Pick a look and a feel', 'A few taps say what the dog is like and how the note should sound.'], ['See the painting', 'It takes about a minute. The buyer sees it on the gift before paying.']].flatMap(([t, s], i) => [...(i ? [fill(80, 230 + i * 190, 860, 2, k.hex('hs-line'))] : []), big(k, 80, 262 + i * 190, 860, 60, t, 48, { line: 1.1 }), text(k, 80, 324 + i * 190, 860, 84, s, 28)]), art(k, 'gift-blanket-chair', 1040, 0, 560, H, 0.5)] },
      { ground: burg, notes: `Change the headline and the picture. ${HEAD} ${LATER('heartside.io', 'under the headline, in Karla Bold, size 33, in the same cream')} ${SWAP} ${CLOSED}`, boxes: [art(k, 'painting-doodle', 0, 0, 600, H, 0.2), big(k, 677, 290, 790, 280, 'Your dog’s\ngift for you.', 136, { ...pale, title: true, smaller: [70, 58, 46] }), dogBig(k, 1360, 700, 140)] },
    ] } },
  'one-pager': (k) => ({ width: 1240, height: 1754, slides: [{ ground: k.hex('hs-cream'), notes: `Change any of the words, the headline and the burgundy line too. ${HEAD} ${LATER('heartside.io', 'in the burgundy foot, in place of the name')} ${SWAP} The wide picture suits a dog that sits in the middle of its painting, such as set-golden, set-doodle and set-lab. Put no price on it: read prices in the shop on the day. ${CLOSED}`, boxes: [big(k, 77, 70, 900, 262, 'Your dog\nloves you too.', 136, { title: true, anchor: 'bottom', smaller: [76, 63, 50] }), two(k, 80, 356, 1000, 100, 'Terrible at shopping, though.', 66, { smaller: [40] }), dog(k, 1024, 78, 136), art(k, 'set-golden', 0, 462, 1240, 628, 0.46),
    text(k, 80, 1124, 1080, 110, 'Heartside paints your dog from one photo onto a mug, a blanket or a portrait, as a gift from the dog to the person it loves.', 31, { ink: 'hs-ink' }),
    ...[['One photo', 'Add one clear photo of the dog. Pick a look and a feel, and answer a few taps about it.'], ['One painting', 'It is ready in about a minute, and you see it on the gift before you pay for it.'], ['One note', 'A short note in the dog’s own voice comes in the box, and as a free digital card.']].flatMap(([t, s], i) => [big(k, 80 + i * 370, 1262, 340, 54, t, 40, { line: 1.1 }), text(k, 80 + i * 370, 1318, 340, 190, s, 24)]),
    fill(0, 1552, 1240, 202, k.hex('hs-stamp'), { name: 'The foot' }), big(k, 80, 1590, 700, 60, 'Heartside', 48, { ink: 'hs-on-stamp', line: 1.1, on: k.hex('hs-stamp') }), text(k, 80, 1666, 900, 40, 'Heartside is a Mindmaker LLC company. Mindmaker Ltd in the UK.', 20, { ink: 'hs-on-stamp', on: k.hex('hs-stamp') }), dogBig(k, 1030, 1586, 130)] }] }),
  'share-card-1200x630': (k) => ({ width: 1200, height: 630, slides: [{ ground: k.hex('hs-cream'), notes: `Change the headline, the burgundy line and the picture. ${HEAD} ${LATER('heartside.io', 'under the burgundy line, in Karla Bold, size 22, in ink')} ${SWAP} ${CLOSED} Save the slide as a PNG, 1200 by 630 pixels.`, boxes: share(k) }] }),
  'facebook-cover-1640x856': (k) => ({ width: 1640, height: 856, slides: [{ ground: k.hex('hs-cream'), notes: `Change the headline, the burgundy line and the picture. ${HEAD} A computer trims the top and bottom of this picture and a phone trims the sides, so keep every word where it is now. ${SWAP} ${CLOSED} Save the slide as a PNG, 1640 by 856 pixels.`, boxes: cover(k) }] }),
}
const one = (k, width, height, boxes) => k.slidePages({ width, height, slides: [{ ground: k.hex('hs-cream'), boxes }] })[0].replace(/<section class="page" style="/, '<div style="position:absolute;inset:0;').replace(/<\/section>$/, '</div>')
const drawn = { 'share-card-1200x630': (k) => one(k, 1200, 630, share(k)), 'facebook-cover-1640x856': (k) => one(k, 1640, 856, cover(k)) }
const crop = () => '.crop{background:var(--hs-cream)}.crop .head{font:700 32px/1 var(--font-headline);letter-spacing:-.02em;border:0}.crop .say span,.crop p{font:400 17px/1.4 var(--font-text)!important}.crop .say b{font:700 17px/1.4 var(--font-text)!important}'

export default { page, least: 17, css, small, book, art: drawn, slides, crop }
