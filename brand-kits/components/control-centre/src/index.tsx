// The pieces of the Control Centre design system. Their measures, sizes and colours are the live app's.
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type MouseEventHandler, type ReactNode } from 'react'
import { at, letters } from './drawing'

const names = (...all: (string | false | null | undefined)[]) => all.filter(Boolean).join(' ')
const Blocks = () => <><path d="M0.828 147.148 181.57 147.148 181.57 329.047 0.828 329.047Z" /><path d="M198.414 147.148 379.164 147.148 379.164 329.047 198.414 329.047Z" /><path d="M116.289 68.199 94.938 130.355 181.734 130.355 159.824 68.199Z" /><path d="M242.895 0.945 198.414 130.387 379.164 130.387 333.559 0.945Z" /></>

type Drawn = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & { width?: number; alt?: string }
const drawn = (kind: string, box: string, inside: ReactNode) => ({ width, alt = 'Control Centre', className, style, ...rest }: Drawn) => (
  <span role="img" aria-label={alt} className={names('cc-drawing', kind, className)} style={{ ...(width ? { width } : {}), ...style }} {...rest}><svg viewBox={box} aria-hidden="true">{inside}</svg></span>
)
export const Mark = drawn('cc-mark', '0.828 0.945 378.336 328.102', <g className="cc-paint"><Blocks /></g>)
export const Logo = drawn('cc-logo', '0 0 874.928 164.773', <><g className="cc-paint" transform="scale(.502199) translate(-0.828 -0.945)"><Blocks /></g><path className="cc-letters" transform={at} d={letters} /></>)

const useNarrow = () => {
  const ask = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 1023.98px)').matches
  const [is, set] = useState(ask)
  useEffect(() => { const m = window.matchMedia('(max-width: 1023.98px)'), on = () => set(m.matches); on(); m.addEventListener('change', on); return () => m.removeEventListener('change', on) }, [])
  return is
}
const LADDERS = {
  first: { wide: ['cc-lead', 'cc-lead-64', 'cc-lead-56', 'cc-lead-48', 'cc-lead-40', 'cc-lead-33', 'cc-lead-28'], narrow: ['cc-lead', 'cc-lead-33', 'cc-lead-28', 'cc-title'], lines: 2 },
  page: { wide: ['cc-lead-48', 'cc-lead-40', 'cc-lead-33', 'cc-lead-28', 'cc-title'], narrow: ['cc-lead-33', 'cc-lead-28', 'cc-title'], lines: 2 },
  name: { wide: ['cc-name', 'cc-lead-48', 'cc-lead-40', 'cc-lead-33', 'cc-lead-28'], narrow: ['cc-name', 'cc-lead-33', 'cc-lead-28', 'cc-title'], lines: 1 },
}
/** Two sentences break between them, and never inside one. */
const sentences = (text: string) => text.split(/(?<=[.?!])\s+(?=[A-Z0-9“])/)

export interface HeadlineProps extends Omit<HTMLAttributes<HTMLHeadingElement>, 'children'> { text: string; size?: 'first' | 'page' | 'name'; lines?: number; as?: 'h1' | 'h2' | 'h3' }
export function Headline({ text, size = 'page', lines, as: Tag = 'h2', className, ...rest }: HeadlineProps) {
  const el = useRef<HTMLHeadingElement>(null), narrow = useNarrow(), is = LADDERS[size], most = lines ?? (narrow && size !== 'name' ? is.lines + 1 : is.lines)
  const parts = size === 'name' ? [text] : sentences(text), key = `${size} ${most} ${narrow} ${text}`
  const fit = useCallback(() => {
    const node = el.current
    if (!node || !node.clientWidth) return
    const ladder = narrow ? is.narrow : is.wide, all = [...new Set([...is.wide, ...is.narrow])]
    const wear = (one: string) => { node.classList.remove(...all); node.classList.add(one) }
    for (const one of ladder) {
      wear(one)
      const rows = Math.round(node.getBoundingClientRect().height / (parseFloat(getComputedStyle(node).lineHeight) || 1))
      if (rows <= most && node.scrollWidth <= node.clientWidth + 1) break
    }
  }, [key])
  useLayoutEffect(fit)
  useEffect(() => {
    const node = el.current
    if (!node) return
    let width = node.clientWidth
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { if (node.clientWidth !== width) { width = node.clientWidth; fit() } })
    watch?.observe(node)
    let there = true
    void document.fonts?.ready.then(() => { if (there) fit() })
    return () => { there = false; watch?.disconnect() }
  }, [fit])
  return <Tag ref={el} className={names('cc-headline', className)} {...rest}>{parts.map((p, i) => <span key={i} className={parts.length > 1 ? 'cc-sentence' : undefined}>{i ? ' ' : ''}{p}</span>)}</Tag>
}

type Press = ButtonHTMLAttributes<HTMLButtonElement> & Pick<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel' | 'download'> & { href?: string }
export interface ButtonProps extends Omit<Press, 'children'> { label: string; tone?: 'main' | 'line' | 'quiet'; size?: 'small' | 'normal' | 'large'; hint?: string }
export function Button({ label, tone = 'main', size = 'normal', hint, href, className, disabled, ...rest }: ButtonProps) {
  const look = names('cc-press', `is-${tone}`, size !== 'normal' && `is-${size}`, className), inside = <><span>{label}</span>{hint && <span className="cc-press__hint">{hint}</span>}</>
  return href && !disabled ? <a className={look} href={href} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>{inside}</a> : <button type="button" className={look} disabled={disabled} {...rest}>{inside}</button>
}
export function Link({ className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) { return <a className={names('cc-link', className)} {...rest} /> }

export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> { title: string; meta?: ReactNode; as?: 'h2' | 'h3' }
export function Section({ title, meta, as: Tag = 'h2', className, children, ...rest }: SectionProps) {
  return <section className={names('cc-section', className)} {...rest}><div className="cc-section__head"><Tag className="cc-lede">{title}</Tag>{meta && <span className="cc-label">{meta}</span>}</div>{children}</section>
}
export interface RowProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'onClick'> { title: string; sub?: ReactNode; meta?: ReactNode; tone?: 'waiting' | 'late' | 'main' | 'quiet'; current?: boolean; href?: string; onClick?: MouseEventHandler<HTMLElement> }
export function Row({ title, sub, meta, tone, current, href, onClick, className, children, ...rest }: RowProps) {
  const inside = <>{tone && <i className={names('cc-slant', `is-${tone}`)} aria-hidden="true" />}<span className="cc-row__words"><span className="cc-ui">{title}</span>{sub && <span className="cc-label cc-quiet">{sub}</span>}{children}</span>{meta && <span className={names('cc-label', 'cc-row__meta', tone === 'late' ? 'cc-late' : 'cc-quiet')}>{meta}</span>}</>
  const look = names('cc-row', (href || onClick) && 'is-press', current && 'cc-block', className), on = current ? { 'aria-current': 'true' as const } : {}
  if (href) return <a className={look} href={href} onClick={onClick} {...on} {...rest}>{inside}</a>
  if (onClick) return <button type="button" className={look} onClick={onClick} {...on} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>{inside}</button>
  return <div className={look} {...on} {...rest}>{inside}</div>
}
export interface MeterProps extends HTMLAttributes<HTMLSpanElement> { done: number; of: number; label: string }
export function Meter({ done, of, label, className, ...rest }: MeterProps) {
  return <span role="img" aria-label={label} className={names('cc-meter', className)} {...rest}>{Array.from({ length: of }, (_, i) => <i key={i} className={i < done ? 'is-done' : undefined} />)}</span>
}

export interface MoveProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> { head?: string; text: string; press: ButtonProps; more?: ReactNode; meta?: ReactNode; as?: 'h1' | 'h2' }
export function Move({ head, text, press, more, meta, as = 'h1', className, ...rest }: MoveProps) {
  return (
    <section className={names('cc-move', 'cc-block', className)} {...rest}>
      {head && <p className="cc-move__head">{head}</p>}
      <Headline as={as} size="first" text={text} />
      <div className="cc-move__foot"><Button size="large" {...press} />{more && <div className="cc-move__more">{more}</div>}{meta && <p className="cc-move__meta cc-label">{meta}</p>}</div>
    </section>
  )
}

type Choice = { id: string; label: string; count?: number; late?: boolean }
const steer = (e: KeyboardEvent<HTMLElement>) => {
  const all = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('button')], now = all.indexOf(document.activeElement as HTMLButtonElement)
  const to = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, Home: 0, End: all.length - 1 }[e.key]
  if (now < 0 || to === undefined) return
  e.preventDefault(); const next = all[(to + all.length) % all.length]; next.focus(); next.click()
}
export interface SegmentsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> { label: string; items: Choice[]; value: string; onChange?: (id: string) => void; kind?: 'words' | 'days'; size?: 'place' | 'normal' }
export function Segments({ label, items, value, onChange, kind = 'words', size = 'normal', className, ...rest }: SegmentsProps) {
  return (
    <div role="tablist" aria-label={label} className={names('cc-segments', `is-${kind}`, size === 'place' && 'is-place', className)} onKeyDown={steer} {...rest}>
      {items.map((s) => <button key={s.id} type="button" role="tab" aria-selected={s.id === value} tabIndex={s.id === value ? 0 : -1} className={names(kind === 'days' && s.id === value && 'cc-block', s.late && s.id !== value && 'cc-late')} onClick={() => onChange?.(s.id)}><span data-words={s.label}>{s.label}{s.count ? ` ${s.count}` : ''}</span></button>)}
    </div>
  )
}
type ChipsProps = Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> & { label: string; items: Choice[] } & ({ many?: false; value: string | null; onChange?: (id: string) => void } | { many: true; value: string[]; onChange?: (ids: string[]) => void })
export function Chips({ label, items, className, ...props }: ChipsProps) {
  const { many, value, onChange, ...rest } = props as { many?: boolean; value: string | string[] | null; onChange?: (v: string | string[]) => void }
  const on = (id: string) => (Array.isArray(value) ? value.includes(id) : value === id)
  const pick = (id: string) => onChange?.(many ? (on(id) ? (value as string[]).filter((x) => x !== id) : [...(value as string[]), id]) : id)
  return <div role="group" aria-label={label} className={names('cc-chips', className)} {...rest}>{items.map((c) => <button key={c.id} type="button" aria-pressed={on(c.id)} className={names(on(c.id) && 'cc-picked')} onClick={() => pick(c.id)}>{c.label}{c.count ? ` ${c.count}` : ''}</button>)}</div>
}
export interface SliderProps { label: string; value: number; onChange?: (value: number) => void; min?: number; max?: number; step?: number; unit?: string; hint?: string; disabled?: boolean; className?: string }
export function Slider({ label, value, onChange, min = 0, max = 100, step = 1, unit = '%', hint, disabled, className }: SliderProps) {
  const id = useId(), share = max > min ? ((value - min) / (max - min)) * 100 : 0
  return (
    <div className={names('cc-slider', className)}>
      <div className="cc-slider__words"><label className="cc-ui" htmlFor={id}>{label}</label><output className="cc-ui" htmlFor={id}>{value}{unit}</output></div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} disabled={disabled} aria-valuetext={`${value}${unit}`} aria-describedby={hint ? `${id}-hint` : undefined} style={{ '--share': `${share}%` } as CSSProperties} onChange={(e) => onChange?.(Number(e.currentTarget.value))} />
      {hint && <p id={`${id}-hint`} className="cc-label cc-quiet">{hint}</p>}
    </div>
  )
}

export interface NoticeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> { what: string; line?: string; onRetry?: () => Promise<unknown> | void; tone?: 'main' | 'line'; as?: 'h1' | 'h2' | 'h3'; more?: ReactNode }
export function Notice({ what, line = 'Nothing was changed. Try again in a minute.', onRetry, tone = 'main', as = 'h2', more, className, ...rest }: NoticeProps) {
  const [busy, set] = useState(false), here = useRef(true)
  useEffect(() => { here.current = true; return () => { here.current = false } }, [])
  const again = async () => { set(true); try { await onRetry?.() } finally { if (here.current) set(false) } }
  return <div role="alert" className={names('cc-notice', className)} {...rest}><Headline as={as} size="page" text={`${what} could not be loaded.`} /><p className="cc-body cc-quiet">{line}</p>{(onRetry || more) && <div className="cc-notice__foot">{onRetry && <Button tone={tone} disabled={busy} label={busy ? 'Loading again' : 'Try again'} onClick={() => { void again() }} />}{more}</div>}</div>
}

/** One place, tool or product. Give it an address, or something to do. */
export interface Stop { id: string; label: string; href?: string; onClick?: MouseEventHandler<HTMLElement>; state?: string; tone?: 'late' | 'waiting'; strong?: boolean }
const Go = ({ stop, here, className }: { stop: Stop; here?: boolean; className?: string }) => {
  const inside = stop.state ? <><span>{stop.label}</span><span className={names('cc-stop__state', stop.tone === 'late' ? 'cc-late' : stop.tone === 'waiting' ? 'cc-waiting' : 'cc-quiet')}>{stop.state}</span></> : stop.label
  const look = names(className, stop.strong && 'cc-waiting', here && 'is-here'), on = here ? { 'aria-current': 'page' as const } : {}
  return stop.href ? <a className={look} href={stop.href} onClick={stop.onClick} {...on}>{inside}</a> : <button type="button" className={look} onClick={stop.onClick} {...on}>{inside}</button>
}
const List = ({ of, current, className, label }: { of?: Stop[]; current?: string; className: string; label: string }) => (of?.length ? <ul aria-label={label} className={className}>{of.map((s) => <li key={s.id}><Go stop={s} here={s.id === current} /></li>)}</ul> : null)

export interface RailProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> { places: Stop[]; current?: string; products?: Stop[]; more?: Stop[]; foot?: Stop[] }
export function Rail({ places, current, products, more, foot, className, ...rest }: RailProps) {
  return <aside aria-label="Control Centre" className={names('cc-rail', className)} {...rest}><Mark width={58} alt="" aria-hidden="true" /><nav aria-label="Places"><List of={places} current={current} className="cc-rail__places" label="Main places" /><List of={products} current={current} className="cc-rail__products" label="Products" /><List of={more} current={current} className="cc-rail__more" label="More places" /></nav><List of={foot} current={current} className="cc-rail__foot" label="Settings" /></aside>
}
export interface DockProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> { lead: Stop; keys?: string; tools: Stop[] }
export function Dock({ lead, keys, tools, className, ...rest }: DockProps) {
  return <nav aria-label="Tools" className={names('cc-dock', className)} {...rest}><Go stop={lead} className="cc-title cc-dock__lead" />{keys && <kbd className="cc-label cc-quiet">{keys}</kbd>}<div className="cc-dock__tools">{tools.map((t) => <Go key={t.id} stop={t} />)}</div></nav>
}
export interface PhoneBarProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> { items: Stop[]; current?: string }
export function PhoneBar({ items, current, className, style, ...rest }: PhoneBarProps) {
  return <nav aria-label="Places" className={names('cc-bar', className)} style={{ gridTemplateColumns: `repeat(${items.length},minmax(0,auto))`, ...style }} {...rest}>{items.map((s) => <Go key={s.id} stop={s} here={s.id === current} />)}</nav>
}

export function ShareCard({ className, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, 'children'>) { return <div data-theme="black" className={names('cc-share', className)} {...rest}><Logo /></div> }
