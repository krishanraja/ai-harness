// Colour maths for the brand kits: read what a stylesheet writes, give back sRGB, and measure contrast (WCAG 2).

const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)

function fromOklab(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => clamp(toGamma(clamp(c))))
}

function fromHsl(h, s, l) {
  const f = (n) => {
    const k = (n + h / 30) % 12
    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [f(0), f(8), f(4)]
}

const part = (t, whole = 1) => (t.endsWith('%') ? (parseFloat(t) / 100) * whole : parseFloat(t))
const angle = (t) => { const n = parseFloat(t); return (((/turn$/.test(t) ? n * 360 : /rad$/.test(t) ? (n * 180) / Math.PI : n) % 360) + 360) % 360 }

/**
 * { rgb: [r, g, b] from 0 to 1, a } for a colour as CSS writes it, or null. Bare channels ("11 13 18" and
 * "152.7 31.4% 6.9%", the two ways a stylesheet keeps them for rgb(var(--x)) and hsl(var(--x))) are read too.
 */
export function parseColour(text) {
  let t = String(text).trim().toLowerCase()
  if (t === 'white') t = '#ffffff'
  if (t === 'black') t = '#000000'
  let m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(t)
  if (m) {
    const h = m[1].length < 6 ? [...m[1]].map((c) => c + c).join('') : m[1]
    const n = h.match(/../g).map((x) => parseInt(x, 16) / 255)
    return { rgb: n.slice(0, 3), a: n[3] ?? 1 }
  }
  if (/^[\d.]+ [\d.]+ [\d.]+$/.test(t)) t = `rgb(${t})`
  if (/^[\d.]+(deg)? [\d.]+% [\d.]+%$/.test(t)) t = `hsl(${t})`
  m = /^(rgba?|hsla?|oklch|oklab)\(([^()]*)\)$/.exec(t)
  if (!m) return null
  const p = m[2].split(/[\s,/]+/).filter(Boolean).map((x) => (x === 'none' ? '0' : x))
  if (p.length < 3 || p.length > 4 || p.some((x) => !/^-?[\d.]+(e-?\d+)?(%|deg|rad|turn)?$/.test(x))) return null
  const a = p[3] === undefined ? 1 : clamp(part(p[3]))
  const kind = m[1].slice(0, 5)
  if (kind.startsWith('rgb')) return { rgb: p.slice(0, 3).map((x) => clamp(x.endsWith('%') ? part(x) : parseFloat(x) / 255)), a }
  if (kind.startsWith('hsl')) return { rgb: fromHsl(angle(p[0]), clamp(part(p[1].endsWith('%') ? p[1] : `${p[1]}%`)), clamp(part(p[2].endsWith('%') ? p[2] : `${p[2]}%`))).map((c) => clamp(c)), a }
  if (kind === 'oklch') { const C = part(p[1], 0.4), h = (angle(p[2]) * Math.PI) / 180; return { rgb: fromOklab(part(p[0]), C * Math.cos(h), C * Math.sin(h)), a } }
  return { rgb: fromOklab(part(p[0]), part(p[1], 0.4), part(p[2], 0.4)), a }
}

const byte = (c) => Math.round(c * 255)
/** "#0a1b3d", with the alpha pair only when it is see-through. */
export const hex = ({ rgb, a }) => `#${[...rgb, ...(a < 1 ? [a] : [])].map((c) => byte(c).toString(16).padStart(2, '0')).join('')}`
export const bytes = ({ rgb }) => rgb.map(byte)
/** What a see-through colour looks like on a solid one. */
export const over = (top, under) => ({ rgb: top.rgb.map((c, i) => c * top.a + under.rgb[i] * (1 - top.a)), a: 1 })
const luminance = ({ rgb }) => { const [r, g, b] = rgb.map((c) => toLinear(byte(c) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
/** A contrast figure to one decimal place. It is rounded, but never up to a limit the colours do not reach. */
export const tenth = (r) => { const n = Math.round(r * 10) / 10; return [3, 4.5, 7].some((l) => r < l && n >= l) ? Math.floor(r * 10) / 10 : n }

/** WCAG contrast of text on a solid ground. See-through text is laid on the ground first. */
export function contrast(text, ground) {
  const [x, y] = [luminance(over(text, ground)), luminance(ground)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
