// The drawing of a slide's boxes as a web page. It is apart from pptx.mjs so that a browser can load it too: a maker page draws with it.
import { curly } from './curly.mjs'

/** The same slides as pages, for the PDF preview: one description, so the two cannot drift. */
export function slidePages(doc, esc, url) {
  return doc.slides.map((s) => `<section class="page" style="background:${s.ground}">${s.boxes.filter((b) => !b.aside).map((b) => {
    const at = `position:absolute;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;${b.points ? `clip-path:polygon(${b.points.map(([x, y]) => `${x}px ${y}px`).join(',')});` : ''}`
    if (b.crop) { const [l, t, r, d] = b.crop, W = b.w / (1 - l - r), H = b.h / (1 - t - d); return `<div style="${at}overflow:hidden"><img style="position:absolute;left:${-l * W}px;top:${-t * H}px;width:${W}px;height:${H}px" src="${url(b.picture)}" alt="${esc(b.alt ?? '')}"></div>` }
    if (b.picture) return `<img style="${at}" src="${url(b.picture)}" alt="${esc(b.alt ?? '')}">`
    if (b.text === undefined) return `<div style="${at}${b.fade ? `background:linear-gradient(90deg,${b.fade.map(([p, c, a = 1]) => `${c.slice(0, 7)}${Math.round(a * 255).toString(16).padStart(2, '0')} ${p * 100}%`).join(',')})` : b.fill ? `background:${b.fill}` : ''}${b.guide ? `;border:2px dashed ${b.guide}` : ''}${b.round ? ';border-radius:50%' : ''}"></div>`
    const anchor = { top: 'start', middle: 'center', bottom: 'end' }[b.anchor ?? 'top']
    return `<div${b.on ? ` data-on="${b.on}"` : ''} style="${at}${b.fill ? `background:${b.fill};` : ''}display:grid;align-content:${anchor};text-align:${b.align ?? 'left'};font:${b.face.italic ? 'italic ' : ''}${b.face.weight} ${b.size}px/${b.line ?? 1.2} ${b.face.swap ? `'${b.face.swap.as}', ` : ''}'${b.face.family}';${b.letters ? `letter-spacing:${b.letters}em;` : ''}${b.gap ? `word-spacing:${b.gap}em;` : ''}color:${b.colour}">${curly(b.text).split('\n').map((t) => `<div>${esc(t) || '&nbsp;'}</div>`).join('')}</div>`
  }).join('')}</section>`)
}
