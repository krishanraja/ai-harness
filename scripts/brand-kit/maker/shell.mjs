// The page around the picture. A brand's own part says which boxes there are, what is true, and how the picture is drawn. This asks for the
// boxes, shows what is missing, shows the picture, and saves it. Nothing is sent anywhere and nothing is kept.
const $ = (tag, set = {}, ...kids) => { const e = document.createElement(tag); for (const [n, v] of Object.entries(set)) if (v !== undefined && v !== false) n === 'on' ? Object.entries(v).forEach(([k, f]) => e.addEventListener(k, f)) : n in e && typeof v !== 'string' ? (e[n] = v) : e.setAttribute(n, v === true ? '' : v); e.append(...kids.flat().filter((k) => k !== undefined && k !== null && k !== false)); return e }
const { css } = JSON.parse(document.getElementById('kit').textContent)
document.head.append($('style', {}, css))

export async function start() {
  const frame = $('iframe', { title: 'The picture', tabindex: '-1', scrolling: 'no' }), code = document.getElementById('brand').textContent
  frame.srcdoc = '<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body></body></html>'
  const holder = $('div', { class: 'sheet' }, frame), list = $('ul'), panel = $('div', { class: 'panel', role: 'status' }), save = $('button', { type: 'button', class: 'save' }, 'Save the picture'), note = $('p', { class: 'note', role: 'status' }), alt = $('p', { class: 'alt' })
  const form = $('form', { on: { submit: (e) => e.preventDefault() } }), right = $('section', { 'aria-label': 'The picture' }, panel, holder, save, note, alt)
  document.querySelector('main').append(form, right)
  await new Promise((done) => (frame.onload = done))
  const win = frame.contentWindow, doc = frame.contentDocument
  doc.head.append(Object.assign(doc.createElement('style'), { textContent: css }))
  await Promise.all([...doc.fonts, ...document.fonts].map((f) => f.load().catch(() => {})))
  win.eval(code)
  const M = win.MAKER, v = {}, touched = new Set(), errors = new Map()
  let piece = M.pieces[0], pressed = false, ready = false, had = ''
  const empty = () => { for (const k of Object.keys(v)) delete v[k] }
  const fill = (values) => { empty(); Object.assign(v, structuredClone(values)) }

  /** One box, with its label, its hint and what is wrong with it. */
  const box = (f) => {
    const id = `b-${f.id}`, err = $('p', { class: 'err', id: `${id}-err` }), hint = f.hint && $('p', { class: 'hint', id: `${id}-hint` }, f.hint)
    errors.set(f.id, err)
    const by = `${hint ? `${id}-hint ` : ''}${id}-err`, change = (x) => { v[f.id] = x; touched.add(f.id); if (M.heard) { M.heard(v, f.id); followed(f.id) } draw() }
    if (f.kind === 'choice' && f.options.length <= 4) return $('fieldset', { 'aria-describedby': by }, $('legend', {}, f.label), hint, $('div', { class: 'chips' }, f.options.map((o) => $('label', { class: 'chip' }, $('input', { type: 'radio', name: f.id, value: o.id, checked: v[f.id] === o.id, on: { change: () => change(o.id) } }), $('span', {}, o.label)))), err)
    if (f.kind === 'many') return $('fieldset', { 'aria-describedby': by }, $('legend', {}, f.label), hint, $('div', { class: 'chips' }, f.options.map((o) => $('label', { class: 'chip' }, $('input', { type: 'checkbox', name: f.id, value: o.id, checked: !!v[f.id]?.includes(o.id), on: { change: (e) => change(f.options.map((x) => x.id).filter((x) => (x === o.id ? e.target.checked : v[f.id]?.includes(x)))) } }), $('span', {}, o.label)))), err)
    if (f.kind === 'table') return $('fieldset', { 'aria-describedby': by }, $('legend', {}, f.label), hint, $('div', { class: 'table' }, $('i'), f.columns.map((c) => $('b', { 'aria-hidden': 'true' }, c.label)), f.rows.flatMap((r) => [$('span', {}, r.label), ...f.columns.map((c) => $('input', { 'data-cell': `${f.id}.${r.id}.${c.id}`, type: c.kind === 'date' ? 'date' : 'text', inputmode: c.kind === 'number' ? 'decimal' : undefined, 'aria-label': `${r.label}: ${c.label}`, value: v[f.id]?.[r.id]?.[c.id] ?? '', on: { input: (e) => change({ ...v[f.id], [r.id]: { ...v[f.id]?.[r.id], [c.id]: e.target.value } }) } }))])), err)
    const on = { input: (e) => change(e.target.value) }
    const input = f.kind === 'choice' ? $('select', { id, 'aria-describedby': by, on: { change: (e) => change(e.target.value) } }, $('option', { value: '' }, 'Choose one'), f.options.map((o) => $('option', { value: o.id, selected: v[f.id] === o.id }, o.label)))
      : f.kind === 'lines' ? $('textarea', { id, rows: String(f.rows ?? 3), 'aria-describedby': by, on }, v[f.id] ?? '')
        : $('input', { id, type: f.kind === 'date' ? 'date' : 'text', inputmode: f.kind === 'number' ? 'numeric' : undefined, autocomplete: 'off', 'aria-describedby': by, value: v[f.id] ?? '', on })
    return $('div', { class: `box${f.half ? ' half' : ''}` }, $('label', { for: id }, f.label), hint, input, err)
  }
  /** Boxes that another box has filled in: a pasted sentence fills the date and the figures. */
  const followed = (from) => { for (const f of M.fields(v, piece)) { const e = f.id !== from && form.querySelector(`#b-${f.id}`); if (e && e.value !== (v[f.id] ?? '')) e.value = v[f.id] ?? '' } }
  const shown = () => piece.id + M.fields(v, piece).map((f) => f.id + (f.options?.length ?? '') + f.label).join()
  const build = () => {
    const a = document.activeElement, keep = a?.id ? `#${a.id}` : a?.dataset?.cell ? `[data-cell="${a.dataset.cell}"]` : ['radio', 'checkbox'].includes(a?.type) ? `input[name="${a.name}"][value="${a.value}"]` : ''
    had = shown(); errors.clear()
    const button = (label, click) => $('button', { type: 'button', on: { click } }, label)
    form.replaceChildren(
      $('fieldset', {}, $('legend', {}, 'What are you making?'), $('div', { class: 'chips' }, M.pieces.map((p) => $('label', { class: 'chip' }, $('input', { type: 'radio', name: 'piece', value: p.id, checked: p === piece, on: { change: () => { piece = p; build(); draw() } } }), $('span', {}, p.title, $('small', {}, `${p.width} by ${p.height}`)))))),
      $('p', { class: 'says' }, piece.says), $('div', { class: 'foot' }, button('Fill in a real example', () => { fill(M.example(piece.id)); touched.clear(); build(); draw() }), button('Empty the boxes', () => { empty(); touched.clear(); pressed = false; build(); draw() })),
      ...M.fields(v, piece).map(box))
    if (keep) form.querySelector(keep)?.focus()
  }
  /** The size the picture is laid out at. A picture drawn the way a phone shows the site is laid out at a phone's width and saved larger. */
  const size = () => ({ w: piece.width / (piece.zoom ?? 1), h: piece.height / (piece.zoom ?? 1) })
  /** What is still wrong, in the order of the boxes. Nothing is drawn while anything is. */
  const wrongs = () => {
    const bad = M.check(v, piece)
    if (!bad.length) {
      const body = doc.body; const { w, h } = size(); Object.assign(frame.style, { width: `${w}px`, height: `${h}px` }); body.style.cssText = `margin:0;width:${w}px;height:${h}px;overflow:hidden`
      try { body.className = M.root ?? ''; body.innerHTML = `<div data-picture="" style="position:relative;width:${w}px;height:${h}px;overflow:hidden">${M.draw(v, piece)}</div>`; bad.push(...(M.after?.(body.firstChild, v, piece) ?? []), ...M.misfits(body.firstChild, { width: w, height: h, edge: piece.edge })) } catch (e) { bad.push({ say: `This cannot be drawn: ${e.message}` }) }
    }
    return bad
  }
  function draw() {
    if (shown() !== had) build()
    const bad = wrongs(), nothing = !Object.values(v).some((x) => (typeof x === 'object' && x ? Object.values(x).some((r) => Object.values(r).some(Boolean)) : x))
    ready = !bad.length
    for (const [id, e] of errors) { const mine = bad.filter((b) => b.field === id && (!b.missing || pressed)); e.textContent = mine.map((b) => b.say).join(' '); form.querySelector(`#b-${id}`)?.setAttribute('aria-invalid', String(!!mine.length)) }
    panel.hidden = ready; holder.hidden = !ready; note.textContent = ''; alt.replaceChildren()
    if (!ready) { list.replaceChildren(...[...new Set(bad.map((b) => b.say))].slice(0, 8).map((s) => $('li', {}, s))); panel.replaceChildren($('p', {}, nothing ? 'The picture appears here when the boxes are filled in.' : bad.every((b) => b.missing) ? 'Still to fill in:' : 'The picture is not drawn, because:'), nothing ? '' : list); return }
    scale(); const a = M.alt?.(v, piece); if (a) alt.append($('b', {}, 'Words for people who cannot see the picture:'), ` ${a}`)
  }
  const scale = () => { if (!ready) return; const z = Math.min(1, right.clientWidth / piece.width, Math.max(420, innerHeight - 230) / piece.height); Object.assign(holder.style, { width: `${piece.width * z}px`, height: `${piece.height * z}px` }); frame.style.transform = `scale(${z * (piece.zoom ?? 1)})` }
  addEventListener('resize', scale)

  const sum = (d) => { let h = 2166136261; for (let i = 0; i < d.length; i += 4) h = Math.imul(h ^ (d[i] | (d[i + 1] << 8) | (d[i + 2] << 16)), 16777619); return h >>> 0 }
  /** The picture as pixels: the same page, drawn once more as a picture file. A browser may start before the fonts are in, so it is drawn until it stops changing. */
  const pixels = async (rules) => {
    const page = doc.body.cloneNode(true); page.prepend(Object.assign(doc.createElement('style'), { textContent: rules }))
    const { w, h } = size(), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject x="0" y="0" width="${w}" height="${h}">${new XMLSerializer().serializeToString(page)}</foreignObject></svg>`
    const canvas = $('canvas'), pen = canvas.getContext('2d', { willReadFrequently: true }); canvas.width = piece.width; canvas.height = piece.height
    for (let i = 0, last = null; i < 8; i++) {
      const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; await img.decode()
      pen.clearRect(0, 0, piece.width, piece.height); pen.drawImage(img, 0, 0, piece.width, piece.height)
      const now = sum(pen.getImageData(0, 0, piece.width, piece.height).data)
      if (now === last) return { canvas, pen, sum: now }
      last = now; await new Promise((r) => setTimeout(r, 60))
    }
    throw new Error('the picture keeps changing')
  }
  const CANNOT = 'This browser cannot save the picture. Open this page in Chrome or Edge.'
  /** The finished file, or the reason there is none. */
  const make = async () => {
    const bad = wrongs(); if (bad.length) return { bad }
    try {
      const got = await pixels(css), plain = await pixels(css.replace(/@font-face\s*\{[^}]*\}/g, ''))
      if (got.sum === plain.sum) return { bad: [{ say: 'The typeface did not load, so nothing was saved. Press the button again.' }] }
      const wrong = await M.proof?.(got.pen, v, piece) ?? []; if (wrong.length) return { bad: wrong }
      const blob = await new Promise((done) => got.canvas.toBlob(done, 'image/png'))
      return blob ? { blob, name: `${M.file(v, piece)}.png` } : { bad: [{ say: CANNOT }] }
    } catch { return { bad: [{ say: CANNOT }] } }
  }
  save.addEventListener('click', async () => {
    pressed = true; draw()
    if (!ready) { form.querySelector('[aria-invalid=true]')?.focus(); note.textContent = 'Nothing was saved. Fill in what is missing first.'; return }
    note.textContent = 'Saving.'
    const { bad, blob, name } = await make()
    if (bad) { note.textContent = bad.map((b) => b.say).join(' '); return }
    const url = URL.createObjectURL(blob); $('a', { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 10_000)
    note.textContent = `Saved as ${name}, in the folder your browser uses for downloads.`
  })
  build(); draw()
  /** For the tests: fills in the boxes by code and hands back what a person would get. */
  window.maker = {
    pieces: M.pieces.map(({ id, width, height }) => ({ id, width, height })), example: (id) => JSON.parse(JSON.stringify(M.example(id))), alt: () => alt.textContent,
    set: (id, values) => { piece = M.pieces.find((p) => p.id === id); fill(values); build(); draw(); return wrongs().map((b) => b.say) },
    make: async () => { const r = await make(); if (r.bad) return { bad: r.bad.map((b) => b.say) }; let s = ''; for (const b of new Uint8Array(await r.blob.arrayBuffer())) s += String.fromCharCode(b); return { name: r.name, png: btoa(s) } },
  }
  document.documentElement.dataset.ready = 'yes'
}
