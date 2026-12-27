// The pieces of the Legibility design system. The barcode and the mark are the website's own files. The rest is the website's
// own markup and class names, with its sign-in, its network calls and its analytics left out.
import { Barcode } from "@/components/site/Barcode";
import { Mark } from "@/components/site/Mark";

const WORD = "{{data Logos/legibility-wordmark-on-light-574w.png}}";
const join = (...names) => names.filter(Boolean).join(" ");
const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="square" aria-hidden><path d="M5 12h14M12 5v14" /></svg>
);

export { Barcode, Mark };

export function Button({ label, variant = "ink", size = "large", href, className, ...rest }) {
  const name = join("lg-button", size === "large" && "lg-button--large", variant !== "ink" && `lg-button--${variant}`, className);
  return href ? <a className={name} href={href} {...rest}>{label}</a> : <button type="button" className={name} {...rest}>{label}</button>;
}

export function Link({ href = "#", className, children, ...rest }) {
  return <a className={join("lg-link", className)} href={href} {...rest}>{children}</a>;
}

export function Band({ ground = "white", ruled = false, children, className, ...rest }) {
  return <section className={join("band", ground !== "white" && `band-${ground}`, ruled && "band-rule", className)} {...rest}><div className="wrap">{children}</div></section>;
}

export function Headline({ children, size = "band", as, className, ...rest }) {
  const Tag = as || (size === "opening" ? "h1" : size === "small" ? "h3" : "h2");
  const text = <Tag className={join(size !== "opening" && "lg-headline", size === "band" && "headline-band", className)} {...rest}>{children}</Tag>;
  return size === "opening" ? <div className="lg-headline check-intro" style={{ paddingBlock: 0 }}>{text}</div> : text;
}

// How wide each letter of the giant figure is, as a share of its size, so a long figure can be drawn smaller and never runs under the words.
const WIDE = { 0: 0.787, 1: 0.536, 2: 0.641, 3: 0.645, 4: 0.746, 5: 0.651, 6: 0.736, 7: 0.612, 8: 0.787, 9: 0.736, ".": 0.348, ",": 0.348, "%": 1.26, $: 0.689 };
const fit = (value) => Math.min(1, 1.74 / ([...String(value)].reduce((sum, c) => sum + (WIDE[c] ?? 0.9) - 0.05, 0.05)));

export function Figure({ value, title, children }) {
  return (
    <div className="method lg-piece">
      <div aria-hidden className="method-fig">{fit(value) < 1 ? <span style={{ display: "block", fontSize: `${fit(value).toFixed(3)}em` }}>{value}</span> : value}</div>
      <div className="method-side"><h2>{title}</h2>{children}</div>
    </div>
  );
}

export function Field({ label, hint, error, id, ...rest }) {
  const own = React.useId(), at = id || own;
  return (
    <div className="lg-piece">
      <label className="lg-field-label" htmlFor={at}>{label}</label>
      <input id={at} className="lg-field" aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${at}-note` : undefined} {...rest} />
      {error ? <p id={`${at}-note`} role="alert" className="lg-hint lg-error">{error}</p> : hint ? <p id={`${at}-note`} className="lg-hint">{hint}</p> : null}
    </div>
  );
}

export function CheckForm({ label = "Your domain", hint = "Free. No sign-in needed.", placeholder = "yourbrand.com", action = "Check homepage", working = "Reading…", busy = false, error, defaultValue, onCheck, children }) {
  const at = React.useId();
  return (
    <div className="lg-piece">
      <div className="check-label"><label htmlFor={at}>{label}</label><span id={`${at}-terms`}>{hint}</span></div>
      <div className="check-joined">
        <form aria-busy={busy} onSubmit={(e) => { e.preventDefault(); if (onCheck) onCheck(new FormData(e.currentTarget).get("address")); }}>
          <input id={at} name="address" required readOnly={busy} autoCapitalize="none" spellCheck={false} inputMode="url" maxLength={253} placeholder={placeholder} defaultValue={defaultValue} aria-invalid={error ? true : undefined} aria-describedby={error ? `${at}-error ${at}-terms` : `${at}-terms`} />
          <button type="submit" disabled={busy} className="lg-button lg-button--large lg-button--gold">{busy ? working : action}</button>
        </form>
      </div>
      {error ? <p role="alert" id={`${at}-error`} className="lg-error" style={{ marginBottom: ".75rem" }}>{error}</p> : null}
      {children}
    </div>
  );
}

export function ResultCard({ host, checked, headline, guidance, evidence, verdict, method, next, barcode = true }) {
  return (
    <div className="result-card lg-piece">
      {barcode ? <Barcode text={host} className="barcode-result" decorative /> : null}
      <div className="result-meta"><span>{host}</span><span>{checked}</span></div>
      <h2>{headline}</h2>
      <p>{guidance}</p>
      <dl className="lg-evidence">
        <div><dt>Evidence</dt><dd>{evidence}</dd></div><div><dt>Verdict</dt><dd>{verdict}</dd></div><div><dt>Method</dt><dd>{method}</dd></div>
      </dl>
      {next ? <div style={{ marginTop: "1rem", borderTop: "3px solid var(--ink)", paddingTop: "1rem" }}><p style={{ maxWidth: "38em" }}>{next}</p></div> : null}
    </div>
  );
}

export function Facts({ facts }) {
  return <dl className="rows facts lg-piece">{facts.map(([name, what]) => <div key={name}><dt>{name}</dt><dd>{what}</dd></div>)}</dl>;
}

export function Rows({ children }) { return <ul className="rows lg-piece">{children}</ul>; }
export function Row({ title, aside, href, children }) {
  return (
    <li>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: ".25rem 1rem" }}>
        <h3>{href ? <a href={href}>{title}</a> : title}</h3>{aside ? <span className="label-line">{aside}</span> : null}
      </div>
      {children ? <p style={{ marginTop: ".375rem", maxWidth: "43.5rem" }}>{children}</p> : null}
    </li>
  );
}

export function Questions({ items }) {
  return <div className="faq-list lg-piece">{items.map(({ q, a, open }) => <details key={q} open={open}><summary><h3>{q}</h3><Plus /></summary><p>{a}</p></details>)}</div>;
}

export function Plans({ children }) { return <div className="plan-rows lg-piece">{children}</div>; }
export function Plan({ name, price, includes = [], thousands = 1, action, variant = "outline", onAct }) {
  return (
    <div className="plan-row">
      <h3>{name}</h3>
      <p className="plan-price">{price}<small>/mo</small></p>
      <ul>{includes.map((line) => <li key={line}>{line}</li>)}</ul>
      <div className="plan-action"><Button label={action} variant={variant} onClick={onAct} /></div>
      <div aria-hidden className="plan-blocks">{Array.from({ length: thousands }, (_, i) => <i key={i} />)}</div>
    </div>
  );
}

export function CodeBlock({ children, label = "Command", large = false }) {
  return <pre role="group" aria-label={label} tabIndex={0} className={large ? "api-command lg-piece" : "code-block command lg-piece"}>{children}</pre>;
}

export function Notice({ tone = "note", title, children }) {
  const wrong = tone === "error";
  return (
    <div role={wrong ? "alert" : "status"} className="lg-piece" style={{ borderTop: `3px solid var(--${wrong ? "destructive" : "ink"})`, paddingTop: "1rem", maxWidth: "43.5rem" }}>
      <p className={wrong ? "lg-error" : undefined} style={{ fontWeight: 650 }}>{title}</p>{children ? <div style={{ marginTop: ".375rem" }}>{children}</div> : null}
    </div>
  );
}

const Brand = ({ className }) => <><Mark /><img src={WORD} width={574} height={166} alt="legibility" className={className} /></>;

/** A link where it is given an address, and a button where it is given something to do. */
const Go = ({ to, className = "", then, children }) => typeof to === "function"
  ? <button type="button" className={`${className} lg-go`.trim()} onClick={(e) => { then?.(); to(e); }}>{children}</button>
  : <a href={to} className={className || undefined} onClick={then}>{children}</a>;

const SITE = "https://legibility.io";
export function Header({ links = [["Check a site", `${SITE}/#check`], ["The index", `${SITE}/readability`], ["The findings", `${SITE}/why`], ["Practice", `${SITE}/practice`], ["Docs", `${SITE}/docs`], ["Pricing", `${SITE}/#pricing`], ["MCP", `${SITE}/docs/mcp`]], action = "Sign in", home = "/", onAct = `${SITE}/dashboard` }) {
  const [menu, setMenu] = React.useState(false), toggle = React.useRef(null), id = React.useId(), close = () => setMenu(false);
  React.useEffect(() => {
    if (!menu) return;
    const outside = (e) => { if (!toggle.current?.closest("header")?.contains(e.target)) setMenu(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [menu]);
  const all = links.map(([text, to]) => <Go key={text} to={to} then={close}>{text}</Go>), account = <Go to={onAct} then={close} className="site-account">{action}</Go>;
  return (
    <header className="public-header-shell" onKeyDown={(e) => { if (menu && e.key === "Escape") { setMenu(false); toggle.current?.focus(); } }}>
      <div className="site-bar">
        <a href={home} className="site-brand"><Brand /></a>
        <nav aria-label="Main" className="public-header-desktop site-nav">{all}{account}</nav>
        <span className="site-bar-account">{account}</span>
        <button type="button" ref={toggle} aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} aria-controls={menu ? id : undefined} onClick={() => setMenu(!menu)} className="public-menu-toggle"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={menu ? "M6 6l12 12M18 6L6 18" : "M4 6h16M4 12h16M4 18h16"} /></svg></button>
      </div>
      {menu && <nav id={id} aria-label="Main menu" className="site-nav lg-menu">{all}{account}</nav>}
    </header>
  );
}

export function Footer({ line = "Whether a machine can read a website, and why when it cannot.", lists = [], children }) {
  return (
    <footer className="site-footer band">
      <div className="wrap footer-grid">
        <div><div className="footer-brand"><Brand /></div><p className="lede">{line}</p>{children ? <p className="small-print">{children}</p> : null}</div>
        {lists.map(([title, links]) => <div key={title} className="footer-list"><h2>{title}</h2><ul>{links.map(([text, href]) => <li key={text}>{href ? <Go to={href}>{text}</Go> : text}</li>)}</ul></div>)}
      </div>
    </footer>
  );
}
