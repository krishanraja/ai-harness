// Draws a website's own components as text, so a maker page can show them without React. It is for components that only draw: a hook gives
// back its first value and nothing is ever drawn twice.
const VOID = new Set(['area', 'br', 'col', 'hr', 'img', 'input', 'line', 'path', 'rect', 'circle', 'stop', 'use'])
const NAMES = { className: 'class', htmlFor: 'for', viewBox: 'viewBox', preserveAspectRatio: 'preserveAspectRatio' }
const PLAIN = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight', 'flex', 'flexGrow', 'flexShrink', 'order', 'aspectRatio'])
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const dash = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
class Raw { constructor(text) { this.text = text } toString() { return this.text } }
export const raw = (text) => new Raw(text)
const css = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([n, v]) => `${n.startsWith('--') ? n : dash(n)}:${typeof v === 'number' && v !== 0 && !n.startsWith('--') && !PLAIN.has(n) ? `${v}px` : v}`).join(';')
const words = (c) => (c === null || c === undefined || c === false || c === true ? '' : Array.isArray(c) ? c.map(words).join('') : c instanceof Raw ? c.text : esc(c))
export const Fragment = ({ children }) => raw(words(children))
export function createElement(type, props, ...children) {
  const { key, ref, dangerouslySetInnerHTML: inner, ...p } = props ?? {}, kids = children.length ? children : p.children
  if (typeof type === 'function') { const out = type({ ...p, children: kids }); return out instanceof Raw ? out : raw(words(out)) }
  const attrs = Object.entries(p).filter(([n, v]) => n !== 'children' && typeof v !== 'function' && v !== undefined && v !== null && v !== false).map(([n, v]) => {
    const name = NAMES[n] ?? (/^(aria|data)-/.test(n) ? n : dash(n))
    return ` ${name}="${n === 'style' ? esc(css(v)) : v === true ? (/^aria-/.test(n) ? 'true' : '') : esc(v)}"`
  }).join('')
  return raw(VOID.has(type) ? `<${type}${attrs}/>` : `<${type}${attrs}>${inner ? inner.__html : words(kids)}</${type}>`)
}
export const memo = (c) => c, useMemo = (f) => f(), useCallback = (f) => f, useId = () => 'm', useState = (v) => [typeof v === 'function' ? v() : v, () => {}], useEffect = () => {}, useRef = (v) => ({ current: v })
export const Children = { map: (c, f) => (c === null || c === undefined ? c : [c].flat(9).map(f)) }
export default { Children, createElement, Fragment, memo, useMemo, useCallback, useId, useState, useEffect, useRef }
