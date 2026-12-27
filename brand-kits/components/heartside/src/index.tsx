// The pieces of the Heartside design system. Their measures are the new shop's, and the two cards are drawn the way the brand's card maker draws them.
import { useId, useLayoutEffect, useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type CSSProperties } from 'react'
import { buddy, mark } from './pictures'

const names = (...all: (string | false | undefined)[]) => all.filter(Boolean).join(' ')

export function Mark({ size, round, alt = 'Heartside', className, style, ...rest }: HTMLAttributes<HTMLImageElement> & { size?: number; round?: boolean; alt?: string }) {
  return <img src={mark} alt={alt} width={192} height={192} className={names('hsk-mark', round && 'is-round', className)} style={{ ...(size ? { '--s': `${size}px` } : {}), ...style } as CSSProperties} {...rest} />
}
export function Buddy({ size, alt = 'Buddy', className, style, ...rest }: HTMLAttributes<HTMLImageElement> & { size?: number; alt?: string }) {
  return <img src={buddy} alt={alt} className={names('hsk-buddy', className)} style={{ ...(size ? { '--s': `${size}px` } : {}), ...style } as CSSProperties} {...rest} />
}

export function Headline({ size = 'page', second, as, children, className, ...rest }: HTMLAttributes<HTMLDivElement> & { size?: 'first' | 'page' | 'gift'; second?: ReactNode; as?: 'h1' | 'h2' | 'h3' }) {
  const Tag = as ?? (size === 'gift' ? 'h3' : size === 'first' ? 'h1' : 'h2')
  return <div className={names('hsk-head', className)} {...rest}><Tag className={size === 'first' ? 'hs-first-headline' : size === 'gift' ? 'hs-gift-name' : 'hs-page-headline'}>{children}</Tag>{second && <p className="hsk-head__two hs-second-line">{second}</p>}</div>
}

type ButtonProps = { label: string; variant?: 'stamp' | 'ink' | 'cream'; href?: string } & ButtonHTMLAttributes<HTMLButtonElement> & Pick<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel' | 'download'>
export function Button({ label, variant = 'stamp', href, className, ...rest }: ButtonProps) {
  const look = names('hsk-btn', variant !== 'stamp' && `hsk-btn--${variant}`, className)
  return href ? <a className={look} href={href} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>{label}</a> : <button type="button" className={look} {...rest}>{label}</button>
}

export function Link({ className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) { return <a className={names('hsk-link', className)} {...rest} /> }

export function Field({ label, hint, error, id, className, ...rest }: { label: string; hint?: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const made = useId(), at = id ?? made, says = error ?? hint
  return (
    <div className={names('hsk-field', className)}>
      <label className="hsk-field__label" htmlFor={at}>{label}</label>
      <input id={at} type="text" aria-invalid={error ? true : undefined} aria-describedby={says ? `${at}-says` : undefined} {...rest} />
      {says && <p id={`${at}-says`} className={names('hsk-field__says', Boolean(error) && 'is-error')} role={error ? 'alert' : undefined}>{says}</p>}
    </div>
  )
}

type PickProps = { label: string; many?: boolean } & InputHTMLAttributes<HTMLInputElement>
export function Row({ label, many, className, ...rest }: PickProps) {
  return <label className={names('hsk-pick hsk-row', className)}><input type={many ? 'checkbox' : 'radio'} {...rest} /><span>{label}</span><span className="hsk-row__dot" aria-hidden="true" /></label>
}
export function Chip({ label, many, className, ...rest }: PickProps) {
  return <label className={names('hsk-pick hsk-chip', className)}><input type={many ? 'checkbox' : 'radio'} {...rest} /><span>{label}</span></label>
}
/** A question with its answers. Rows stand under each other, and chips run along a line. */
export function Choices({ question, chips, children, className }: { question: string; chips?: boolean; children: ReactNode; className?: string }) {
  return <fieldset className={names('hsk-choices', className)} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}><legend className="hsk-legend">{question}</legend><div className={chips ? 'hsk-chips' : 'hsk-rows'}>{children}</div></fieldset>
}

export function GiftCard({ name, picture, alt, price, facts, chosen, className, ...rest }: { name: string; picture: string; alt: string; price?: string; facts?: string; chosen?: boolean } & HTMLAttributes<HTMLElement>) {
  return <article className={names('hsk-gift', chosen && 'is-chosen', className)} {...rest}><img src={picture} alt={alt} /><div className="hsk-gift__row"><h3 className="hsk-gift__name">{name}</h3>{price && <span className="hsk-gift__price">{price}</span>}</div>{facts && <p className="hsk-gift__facts">{facts}</p>}</article>
}

export function NoteCard({ dog, children, className, ...rest }: { dog: string } & HTMLAttributes<HTMLDivElement>) {
  return <div className={names('hsk-note', className)} {...rest}>{typeof children === 'string' ? <p>{children}</p> : children}<p className="hsk-note__sign">Love, {dog}</p></div>
}

export function ReplyBubble({ from = 'buddy', children, className, ...rest }: { from?: 'buddy' | 'customer' } & HTMLAttributes<HTMLParagraphElement>) {
  return <p className={names('hsk-say', from === 'customer' && 'hsk-say--customer', className)} {...rest}>{children}</p>
}

export function OfferStrip({ top, deal, className, ...rest }: { top: string; deal?: string } & HTMLAttributes<HTMLDivElement>) {
  return <div className={names('hsk-strip', !deal && 'hsk-strip--plain', className)} {...rest}>{top}{deal && <b>{deal}</b>}</div>
}

/** The largest size, from the approved card's own down to 72 by twos, at which the headline keeps to two lines and no word is wider than its box. */
function useFit(words: string, second?: string, most = 134, step = 0.95) {
  const card = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = card.current
    if (!el) return
    const fit = () => {
      const title = el.querySelector<HTMLElement>('.hsk-card__title')!, two = el.querySelector<HTMLElement>('.hsk-card__two'), wide = el.clientWidth
      if (!wide) return
      let lines = 2, done = false
      for (let v = most; v >= 72 && !done; v -= 2) {
        el.style.setProperty('--fit', String(v))
        lines = Math.round(title.offsetHeight / ((v * step * wide) / 1080))
        done = lines <= 2 && title.scrollWidth <= title.clientWidth + 1
      }
      el.style.setProperty('--lines', String(lines))
      el.dataset.toolong = done ? '' : 'yes'
      if (two) for (let v = 68; v >= 40; v -= 2) { el.style.setProperty('--fit2', String(v)); if (two.scrollWidth <= two.clientWidth + 1) break }
    }
    fit()
    const watch = new ResizeObserver(fit); watch.observe(el)
    document.fonts?.ready.then(fit)
    return () => watch.disconnect()
  }, [words, second])
  return card
}
type CardProps = { headline: string; picture: string; alt: string } & HTMLAttributes<HTMLDivElement>
export function SocialCard({ headline, second, picture, alt, className, ...rest }: CardProps & { second?: string }) {
  const card = useFit(headline, second)
  return <div ref={card} className={names('hsk-card hsk-social', className)} {...rest}><h2 className="hsk-card__title">{headline}</h2>{second && <p className="hsk-card__two">{second}</p>}<Mark /><img className="hsk-card__art" src={picture} alt={alt} /></div>
}
export function EndCard({ headline, call = 'Link in bio', picture, alt, className, ...rest }: CardProps & { call?: string }) {
  const card = useFit(headline, undefined, 128, 0.977)
  return <div ref={card} className={names('hsk-card hsk-end', className)} {...rest}><img className="hsk-card__art" src={picture} alt={alt} /><h2 className="hsk-card__title">{headline}</h2><p className="hsk-card__call">{call}</p><Mark /></div>
}
