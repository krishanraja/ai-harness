// The pieces of the Pulse design system. The scale and everything drawn on it are the website's own components.
// Headline, Button, Link, Field and Notice are the website's markup, given a name and props.
import { useId, useLayoutEffect, useRef, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { Field as SiteField, Mark, Row as SiteRow, Ruler, ZoneShape } from '@/components/scale/scale'
import { Arrow, BandMark } from '@/components/scale/icons'
import { vars, zoneOf } from '@/components/scale/zones'
import { ReadingHero } from '@/components/reading/ReadingHero'
import { RecentReadings } from '@/components/RecentReadings'
import { VoteChart as SiteVotes } from '@/components/reading/VoteChart'
import { readingCopy } from '@/lib/readingCopy'
import type { FWIData } from '@/lib/types'
import { render } from '../site/badge.js'
import example from './example.json'
import wordmark from './wordmark.json'

export { CitationBand } from '@/components/reading/CitationBand'
export { Mark, Whisker, ZoneShape } from '@/components/scale/scale'
export { Arrow, BandMark, zoneOf }

/** The reading published on 27 December 2026, for previews and for trying a layout. */
export const reading20261227 = example as unknown as FWIData

const names = (...all: (string | false | undefined)[]) => all.filter(Boolean).join(' ')

export function Headline({ size = 'section-large', as, className, ...rest }: HTMLAttributes<HTMLHeadingElement> & { size?: 'index-title' | 'page-title' | 'section-large' | 'section'; as?: 'h1' | 'h2' | 'h3' }) {
  const Tag = as ?? (size.endsWith('title') ? 'h1' : 'h2')
  return <Tag className={names('pu-headline', `pu-headline-${size}`, className)} {...rest} />
}

type ButtonProps = { label: string; variant?: 'ink' | 'line' | 'paper'; href?: string; arrow?: boolean; className?: string } & (ButtonHTMLAttributes<HTMLButtonElement> & Pick<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel' | 'download' | 'hrefLang'>)
export function Button({ label, variant = 'ink', href, arrow, className, ...rest }: ButtonProps) {
  const look = names('pl-btn', variant === 'line' && 'pl-btn-line', variant === 'paper' && 'pl-btn-reverse', className)
  const inside = <>{label}{arrow && <Arrow />}</>
  // With an address it is a link, and everything else it was given goes with it.
  return href ? <a className={look} href={href} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>{inside}</a> : <button type="button" className={look} {...rest}>{inside}</button>
}

export function Link({ action, className, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { action?: boolean }) {
  return <a className={names(action ? 'pl-more' : 'pu-link', className)} {...rest}>{children}{action && <> <Arrow /></>}</a>
}

type FieldProps = { label: string; hint?: string; error?: string; ask?: string } & InputHTMLAttributes<HTMLInputElement>
export function Field({ label, hint, error, ask, id, className, ...rest }: FieldProps) {
  const at = id ?? `pulse-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, says = error || hint ? `${at}-says` : undefined
  const box = <input id={at} aria-invalid={error ? true : undefined} aria-describedby={says} className={names(!ask && 'pu-box', className)} {...rest} />
  return (
    <div className={names('pu-field', Boolean(ask) && 'pu-field-ask')}>
      <label htmlFor={at}>{label}</label>
      {ask ? <div className="pl-ask-field">{box}<button type="submit" className="pl-btn" aria-label={ask}><Arrow /></button></div> : box}
      {says && <p id={says} className={error ? 'pu-error' : 'pu-hint'} role={error ? 'alert' : undefined}>{error ?? hint}</p>}
    </div>
  )
}

export function Notice({ children, action, onAct }: { children: ReactNode; action?: string; onAct?: () => void }) {
  return <div role="status" className="pl-warning"><span>{children}</span>{action && <button type="button" onClick={onAct}>{action}</button>}</div>
}

type ScaleProps = {
  title?: ReactNode; level?: string; zones?: boolean; lines?: 'none' | 'edges' | 'tens' | 'fives'
  band?: { low: number; high: number }; reading?: number; average?: number; names?: boolean; children?: ReactNode
}
/** One scale from 0 to 100. Every Row inside it is read against the ruler at the top. */
export function Scale({ title, level, zones = false, lines = 'fives', band, reading, average, names: named = true, children }: ScaleProps) {
  const scale = (
    <section className={names('pl-plot pu-scale', named ? 'pl-plot-votes' : 'pl-plot-key')}>
      <Ruler zones={zones} current={level} gutter={title && <h2>{title}</h2>} />
      <SiteField grid={lines} band={band} needle={reading} average={average}>{children ?? <SiteRow />}{average != null && <SiteRow className="pu-average"><span className={average > 92 ? 'is-left' : average < 8 ? 'is-right' : undefined} style={vars({ '--v': average })}>Average {average}</span></SiteRow>}</SiteField>
    </section>
  )
  return named ? scale : <div className="pu-alone">{scale}</div>
}

type RowProps = { name: string; note?: string; value: number | string | null; at?: number; kind?: 'input' | 'pillar'; weight?: number; carriedFrom?: string; chosen?: boolean }
/** One line on a Scale: its name, its figure, and its mark at that figure. */
export function Row({ name, note, value, at, kind = 'input', weight, carriedFrom, chosen }: RowProps) {
  const v = at ?? (typeof value === 'number' ? value : null), carried = Boolean(carriedFrom)
  if (kind === 'pillar') return (
    <SiteRow className={names('pl-row-pillar', chosen && 'pu-chosen')} gutter={<>
      <span className="pl-pillar-name"><strong>{name}</strong>{note && <small>{note}</small>}</span>
      <span className="pl-weight">{weight != null && <><span className="pl-weight-track" aria-hidden="true"><span style={{ width: `${weight}%` }} /></span><b>{weight}%</b></>}</span>
      <b className="pl-val">{value ?? <span className="pl-none">unavailable</span>}</b>
    </>}>{v != null && <Mark v={v} kind="diamond" />}</SiteRow>
  )
  return (
    <SiteRow className={names('pl-row-vote', carried && 'is-carried', chosen && 'pu-chosen')} gutter={<><span className="pl-n">{name}{note && <small>{note}</small>}</span><b className="pl-val">{value ?? '--'}</b></>}>
      {v != null && <Mark v={v} hollow={carried} />}
      {v != null && carried && <span className={names('pl-mark-note', v > 60 && 'is-left')} style={vars({ '--v': v })}>Carried from {carriedFrom}</span>}
    </SiteRow>
  )
}

/** The reading of one day, from its published data. */
export function Reading({ data, compact = false, onRefresh = () => {} }: { data: FWIData; compact?: boolean; onRefresh?: () => void }) {
  const coverage = data.monthly.confidence[data.monthly.confidence.length - 1]
  return <ReadingHero data={data} compact={compact} isLoading={false} refreshing={false} level={zoneOf(data.today.overall)}
    coverage={coverage == null ? null : Math.round(coverage * 100)} carry={readingCopy(data).carry} onRefresh={onRefresh} />
}

export function VoteChart({ data, onShowMethodology = () => {} }: { data: FWIData | null; onShowMethodology?: () => void }) {
  return <SiteVotes data={data} onShowMethodology={onShowMethodology} />
}

export function SevenDays({ data, mobile = false }: { data: FWIData | null; mobile?: boolean }) {
  return <RecentReadings data={data} mobile={mobile} />
}

/** The badge other sites carry, drawn by the code they load. It wears the type of the page it stands on. */
export function Badge({ reading, size = 'line' }: { reading: number | null; size?: 'line' | 'card' }) {
  const at = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => { if (at.current) render(at.current, { score: { overall: reading } }) }, [reading, size])
  return <div ref={at} data-fwi-badge={size} />
}

type Entry = { label: string; href?: string; onAct?: () => void }
const SITE = 'https://pulse.fractionl.ai'
const VIEWS: Entry[] = [['Index', '/'], ['My role', '/?view=role'], ['Signals', '/?view=signals'], ['Interpret', '/?view=insights'], ['Sources', '/?view=data'], ['Ask', '/#pulse-ask-question']].map(([label, path]) => ({ label, href: SITE + path }))
const LINKS: Entry[] = [['Citation guide', '/answers/how-to-cite-the-fractional-working-index'], ['Partner access', '/pricing#partner'], ['Sign in', '/login']].map(([label, path]) => ({ label, href: SITE + path }))
/** A link where it has an address, a button where it has something to do. */
const One = ({ label, href, onAct, current }: Entry & { current?: boolean }) => href
  ? <a href={href} onClick={onAct} aria-current={current ? 'page' : undefined}><span>{label}</span></a>
  : <button type="button" onClick={onAct} aria-current={current ? 'page' : undefined}><span>{label}</span></button>

/** The top of every page: Fractionl, Pulse, the views and the links. On a phone the views stand in PhoneBar and the rest in a menu. */
export function Header({ views = VIEWS, links = LINKS, current, back }: { views?: Entry[]; links?: Entry[]; current?: string; back?: Entry }) {
  const [open, setOpen] = useState(false), id = useId(), shut = (e: Entry): Entry => ({ ...e, onAct: () => { setOpen(false); e.onAct?.() } })
  return (
    <header className="pl-top">
      <div className="pl-top-in">
        <div className="pl-brand">
          <svg className="pl-wordmark" viewBox={wordmark.box} role="img" aria-label="Fractionl" fill="currentColor">{wordmark.paths.map((d) => <path key={d} d={d} />)}</svg>
          <strong className="pl-product"><BandMark />Pulse</strong>
        </div>
        {back ? <nav className="pl-resources pl-resources-page" aria-label="Pulse"><One {...back} /></nav> : <>
          <nav className="pl-views" aria-label="Views">{views.map((v) => <One key={v.label} {...v} current={v.label === current} />)}</nav>
          <nav className="pl-resources" aria-label="Resources">{links.map((l) => <One key={l.label} {...l} />)}</nav>
          <button type="button" className="pl-menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={open ? id : undefined} aria-label={open ? 'Close navigation' : 'Open navigation'}><i aria-hidden="true" /></button>
        </>}
      </div>
      {open && !back && <nav id={id} className="pl-menu" aria-label="More navigation">{[...views.slice(2, -1), ...links].map((l) => <One key={l.label} {...shut(l)} current={l.label === current} />)}</nav>}
    </header>
  )
}

/** Up to three views at the thumb, on a phone only. Given the Header's whole list, it takes the first two and the last, and the Header's menu has the rest. */
export function PhoneBar({ views = VIEWS, current }: { views?: Entry[]; current?: string }) {
  const thumb = views.length > 3 ? [views[0], views[1], views[views.length - 1]] : views
  return <nav className="pl-thumb" aria-label="Views at the thumb" style={thumb.length === 3 ? undefined : { gridTemplateColumns: `repeat(${thumb.length}, 1fr)` }}>{thumb.map((v) => <One key={v.label} {...v} current={v.label === current} />)}</nav>
}

/** The foot of every page: whose Pulse is, and the two legal pages. */
export function Footer({ links = [{ label: 'Terms', href: '/terms' }, { label: 'Privacy', href: '/privacy' }] }: { links?: Entry[] }) {
  return <footer className="pl-foot"><p>Pulse is a Mindmaker LLC company. Mindmaker Ltd in the UK.</p><nav aria-label="Legal">{links.map((l) => <One key={l.label} {...l} />)}</nav></footer>
}
