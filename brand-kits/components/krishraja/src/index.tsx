/*
 * krishraja.com as components.
 *
 * Btn, TextLink, BlockTitle, Figure, UnitBars, Ranged and Prose are the site's own code.
 * The rest is the site's own markup and class names, put in small components so they can be used
 * one at a time.
 */
import * as React from 'react';
import { Btn, TextLink } from '@/components/home/shared';
import { BlockTitle } from '@/components/home/BlockTitle';
import { Figure, Prose, Ranged, UnitBars } from '@/components/Receipts';

const { useEffect, useId, useRef, useState } = React;
const WIDE = '(min-width: 768px)';

/** Turns the styles on, and picks the laptop or the phone sizes by the width of the window. */
export function Site({ children, size }: { children?: React.ReactNode; size?: 'laptop' | 'phone' }) {
  const [wide, setWide] = useState(() => size ? size === 'laptop' : window.matchMedia(WIDE).matches);
  useEffect(() => {
    if (size) { setWide(size === 'laptop'); return; }
    const query = window.matchMedia(WIDE);
    const read = () => setWide(query.matches);
    read();
    query.addEventListener('change', read);
    return () => query.removeEventListener('change', read);
  }, [size]);
  return <div className={'home ' + (wide ? 'home--d' : 'home--m')}>{children}</div>;
}

type ButtonProps = { label: string; tone?: 'dark' | 'white'; href?: string; onClick?: () => void; external?: boolean; className?: string; disabled?: boolean };
export function Button({ disabled, ...rest }: ButtonProps) {
  if (disabled) return <button type="button" disabled className={'h-btn h-btn--' + (rest.tone ?? 'dark') + (rest.className ? ' ' + rest.className : '')}>{rest.label}</button>;
  return <Btn {...rest} />;
}
export const Link = TextLink;

const SIZE = { hero: 'h-h1', ask: 'h-ask', section: 'h-h2', 'profile-title': 'kr-title', 'profile-section': 'kr-section-head' } as const;
/** The site's title. It is wiped in once, the first time it is seen. */
export function Headline({ text, size = 'section', as, still, className = '' }: { text: string; size?: keyof typeof SIZE; as?: 'h1' | 'h2' | 'p' | 'span'; still?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const cls = (SIZE[size] + ' ' + className).trim();
  const Tag = as ?? (size === 'hero' || size === 'profile-title' ? 'h1' : 'h2');
  useEffect(() => {
    const title = box.current?.querySelector('.h-blk');
    if (still || !title) return;
    if (!('IntersectionObserver' in window)) { title.classList.add('in'); return; }
    const watch = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) { title.classList.add('in'); watch.disconnect(); } });
    watch.observe(title);
    return () => watch.disconnect();
  }, [still]);
  return <div ref={box} className="kr-headline">{still ? <Tag className={'h-disp ' + cls}>{text}</Tag> : <BlockTitle as={Tag} text={text} className={'h-disp ' + cls} />}</div>;
}

type Ground = 'white' | 'sky' | 'ink' | 'mist';
/** One band of a page. */
export function Section({ ground = 'white', size, title, lead, still, children }: { ground?: Ground; size?: 'section' | 'profile-section'; title?: string; lead?: React.ReactNode; still?: boolean; children?: React.ReactNode }) {
  const tone = ground === 'ink' ? ' h-ink h-dark' : ground === 'white' ? '' : ' h-' + ground;
  return (
    <section className={'h-sec' + tone}>
      <div className="shell">
        {title && <div className="h-sec-head"><Headline text={title} size={size} still={still} />{lead && <p className="h-lede">{lead}</p>}</div>}
        {children}
      </div>
    </section>
  );
}
export function InkSection(props: Omit<React.ComponentProps<typeof Section>, 'ground'>) { return <Section {...props} ground="ink" />; }

/** The line of type that opens a page other than the homepage: his name, and what the page is about. */
export function Byline({ page, home = 'https://www.krishraja.com/' }: { page: string; home?: string }) {
  return <p className="kr-byline"><a href={home}>Krish Raja</a><span aria-hidden="true">/</span>{page}</p>;
}
/** The mist panel beside the talks on a profile page. */
export function Aside({ title, children }: { title: string; children?: React.ReactNode }) {
  const id = useId();
  return <aside className="kr-aside" aria-labelledby={id}><h2 id={id} className="h-disp">{title}</h2>{children}</aside>;
}

/** The filters above the articles. */
export function Tabs({ label, options, value, onChange }: { label: string; options: { id: string; label: string }[]; value: string; onChange?: (id: string) => void }) {
  return (
    <div className="h-tabs" role="group" aria-label={label}>
      {options.map((o) => <button key={o.id} type="button" className="h-tab" data-label={o.label} aria-pressed={value === o.id} onClick={() => onChange?.(o.id)}><span>{o.label}</span></button>)}
    </div>
  );
}

const out = (external?: boolean) => (external ? { target: '_blank', rel: 'noopener noreferrer' } : {});
/** Ruled rows. Put Row, SayingRow and TalkRow in a Rows of the same kind. */
export function Rows({ kind = 'row', children }: { kind?: 'row' | 'saying' | 'talk'; children?: React.ReactNode }) {
  if (kind === 'talk') return <ol className="h-setlist">{children}</ol>;
  return <ul className={kind === 'saying' ? 'h-says' : 'contact-secondary'}>{children}</ul>;
}
/** The contact row. */
export function Row({ title, detail, href, external }: { title: string; detail?: string; href: string; external?: boolean }) {
  return <li><a href={href} {...out(external)}><strong>{title}</strong>{detail && <small>{detail}</small>}</a></li>;
}
/** From the slide deck page. */
export function SayingRow({ talk, line, onOpen }: { talk: string; line: string; onOpen?: () => void }) {
  return <li><button type="button" className="h-say" onClick={onOpen}><span className="t">{talk}</span><span className="l">{line}</span></button></li>;
}
/** The talks on Maven. */
export function TalkRow({ title, description, href, date, dateTime }: { title: string; description?: string; href: string; date?: string; dateTime?: string }) {
  return <li><a href={href} {...out(true)}>{date && <time dateTime={dateTime}>{date}</time>}<h3>{title}</h3>{description && <p>{description}</p>}</a></li>;
}

/** The enquiry dialog. */
type FieldProps = { label: string; lines?: number } & React.InputHTMLAttributes<HTMLInputElement>;
export function Field({ label, lines, ...rest }: FieldProps) {
  return <label className="kr-field">{label}{lines ? <textarea rows={lines} {...(rest as object)} /> : <input {...rest} />}</label>;
}
export function Notice({ kind, title, children }: { kind: 'done' | 'problem' | 'note'; title?: string; children?: React.ReactNode }) {
  if (kind === 'problem') return <p role="alert" className="mr-emailto">{children}</p>;
  if (kind === 'note') return <p className="mr-note">{children}</p>;
  return (
    <div role="status">
      <span className="mr-check"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg></span>
      <h2 className="h-disp">{title}</h2>
      {children && <p className="mr-emailto">{children}</p>}
    </div>
  );
}
/** The box the fields and the notices live in. On the site it is a dialog. */
export function Panel({ title, lead, children }: { title?: string; lead?: React.ReactNode; children?: React.ReactNode }) {
  const id = useId();
  return (
    <div className="mr-dialog kr-panel" role="group" aria-labelledby={title ? id : undefined}>
      <div className="mr-panel">{title && <h2 id={id} className="h-disp">{title}</h2>}{lead && <p className="mr-emailto">{lead}</p>}{children}</div>
    </div>
  );
}

/** The proof page, with the site's own Figure, UnitBars, Ranged and Prose. */
export function Receipt({ figure, units, title, context, children }: { figure: string; units: number[]; title: string; context?: string; children?: string }) {
  return (
    <article className="h-rc">
      <Figure metric={figure} /><UnitBars units={units} />
      <div><h3><Ranged text={title} /></h3><p>{context && <b>{context}. </b>}{children && <Prose text={children} />}</p></div>
    </article>
  );
}

/**
 * The portrait and its one cut, from the site's first page. The site
 * measures the height in script because its corner also peels back. Without the peel the cut needs
 * no script: the photograph's own box gives the height.
 */
export function SlashPortrait({ src, alt, position, children }: { src: string; alt: string; position?: string; children?: React.ReactNode }) {
  const photo = <div className="kr-photo"><img src={src} alt={alt} style={position ? { objectPosition: position } : undefined} /></div>;
  if (!children) return photo;
  return <div className="kr-slash">{photo}<div className="kr-words">{children}</div></div>;
}
