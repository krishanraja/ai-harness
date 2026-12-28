// Full Time's pieces. The board, the seal and the cover are the website's own components; the rest use its markup, sizes and words.
import { MatchSplit } from "@/components/MatchSplit";
import { MatchSeal as SiteSeal } from "@/components/MatchSeal";
import { PunditCover as SiteCover } from "@/components/PunditCover";
import { PauseGlyph, PlayGlyph } from "@/components/TransportGlyphs";
import { PERSONALITIES } from "@/components/PersonalitySelector";
import { splitGrounds, weaveInk } from "@/lib/match-split";
import { clubDisplayName } from "@/lib/premier-league";
import { curly } from "@/lib/utils";

type Match = { home: string; away: string; score?: [number, number] | null; seed?: string };
const fixture = (m: Match) => ({ homeTeam: plain(m.home), awayTeam: plain(m.away), homeScore: m.score?.[0] ?? null, awayScore: m.score?.[1] ?? null });
const plain = (club: string) => club.replace(/\u2019/g, "'");
const seedOf = (m: Match) => m.seed ?? `${m.home}-${m.away}`;
const classes = (...all: (string | false | undefined)[]) => all.filter(Boolean).join(" ");
/** The match in words, as the website writes it: Tottenham 3-1 Coventry. */
const words = (m: Match) => curly(`${clubDisplayName(plain(m.home))} ${m.score ? m.score.join("-") : "v"} ${clubDisplayName(plain(m.away))}`);
const pundit = (name: string) => PERSONALITIES.find((p) => p.name === name) ?? PERSONALITIES[0];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function SplitBoard({ match, height = 340, className, style, ...rest }) {
  return (
    <div className={classes("ft-board", className)} style={{ height, ...style }} role="img" aria-label={words(match)} {...rest}>
      <MatchSplit fixture={fixture(match)} seed={seedOf(match)} crests={false} />
    </div>
  );
}

export function MatchSeal({ match, size = 240, className, style, ...rest }) {
  const f = fixture(match), { away } = splitGrounds(f.homeTeam, f.awayTeam);
  return (
    <div className={classes("ft-seal", className)} style={{ width: size, "--seal": `${size}px`, ...style }} role="img" aria-label={words(match)} {...rest}>
      <SiteSeal seed={seedOf(match)} {...f} awayInk={away.swapped ? weaveInk(away.bg) : undefined} />
    </div>
  );
}

export function PunditCover({ name, match, width = 200, height, className, style, ...rest }) {
  return (
    <span className={classes("ft-cover", className)} style={{ width, height: height ?? Math.round(width * 1.18), ...style }} role="img" aria-label={`${name}’s cover`} {...rest}>
      <SiteCover punditId={pundit(name).id} seed={match ? seedOf(match) : "settings"} fixture={match ? fixture(match) : null} />
    </span>
  );
}

export function PunditPicker({ match, value, onPick, available, label }) {
  const has = (name: string) => !available || available.includes(name), first = PERSONALITIES.find((p) => has(p.name)) ?? PERSONALITIES[0];
  const [own, setOwn] = React.useState(first.name), [missed, setMissed] = React.useState(""), chosen = pundit(value ?? own);
  const heading = label ?? (available?.length === 1 ? "This match’s AI Pundit" : "Pick your AI Pundit");
  return (
    <section className="ft-picker">
      <h2 className="serif ft-picker-label">{heading}</h2>
      <div role="group" aria-label={heading} className="ft-covers">
        {PERSONALITIES.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.name === chosen.name} aria-disabled={!has(p.name)} aria-label={has(p.name) ? p.name : `${p.name}, no show for this match`}
            onClick={() => { if (!has(p.name)) return setMissed(p.name); setMissed(""); setOwn(p.name); onPick?.(p.name); }}>
            <SiteCover punditId={p.id} seed={match ? seedOf(match) : "settings"} fixture={match ? fixture(match) : null} className={has(p.name) ? undefined : "ft-no-show"} />
          </button>
        ))}
      </div>
      <div className="ft-voice" aria-live="polite">
        <p className="serif">{chosen.name}</p>
        <p>{missed ? `No show from ${missed} for this match.` : chosen.tag}</p>
      </div>
    </section>
  );
}

export function PlayButton({ playing = false, size = "var(--play-button)", className, style, ...rest }) {
  return (
    <button type="button" aria-label={playing ? "Pause" : "Play"} className={classes("ft-play", className)} style={{ width: size, height: size, ...style }} {...rest}>
      {playing ? <PauseGlyph /> : <PlayGlyph />}
    </button>
  );
}

export function Progress({ at, of, onSeek, label = "Show progress", state }) {
  const share = `${of ? Math.min(100, (at / of) * 100) : 0}%`;
  return (
    <div className="ft-progress">
      <p><span>{state}</span><span>{clock(at)} / {clock(of)}</span></p>
      <input type="range" className="today-progress" min={0} max={of || 1} step={1} value={Math.round(at)} aria-label={label} aria-valuetext={`${clock(at)} of ${clock(of)}`} style={{ "--progress": share }} onChange={(e) => onSeek?.(Number(e.target.value))} />
    </div>
  );
}

export function MiniPlayer({ match, name, state = "Playing", at = 0, of = 1, onToggle, onOpen }) {
  const going = state === "Playing" || state === "Loading";
  return (
    <div className="ft-mini">
      <div className="ft-mini-line"><i style={{ transform: `scaleX(${at / of})` }} /></div>
      <div className="ft-mini-row">
        <button type="button" className="ft-mini-open" onClick={onOpen} aria-label={`Open player for ${words(match)}, ${name}`}>
          <PunditCover name={name} match={match} width={44} height={48} aria-hidden role={undefined} aria-label={undefined} />
          <span><small>{state}, {name}</small><strong className="serif">{words(match)}</strong></span>
        </button>
        <PlayButton size={44} playing={going} aria-label={going ? "Pause" : state === "Replay" || state === "Retry" ? state : "Play"} onClick={onToggle} />
      </div>
    </div>
  );
}

const Skip = ({ back, onClick }) => (
  <button type="button" className="ft-skip" onClick={onClick} aria-label={back ? "Back 15 seconds" : "Forward 15 seconds"}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={back ? undefined : { transform: "scaleX(-1)" }}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5" />
    </svg>
    <span aria-hidden>15</span>
  </button>
);
/** One mark for each step of time, as the website spaces them. */
const marks = (of: number) => { const step = [1, 3, 5, 15, 30, 60].find((u) => of <= u * 60) ?? Math.ceil(of / 60); return Array.from({ length: Math.ceil(of / step) }, (_, i) => i * step); };

export function FullPlayer({ match, name, date, competition = "Premier League", status = "Now playing", at = 0, of, playing = true, speed = 1, onSeek, onToggle, onSpeed, onClose }) {
  const seek = (to: number) => onSeek?.(Math.max(0, Math.min(to, of)));
  return (
    <section className="ft-player" aria-label={`${words(match)}, ${name}`}>
      <div className="ft-player-head">
        <button type="button" onClick={onClose} aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg></button>
        <p role="status">{status}</p><i />
      </div>
      <p className="ft-player-date">{[competition, date].filter(Boolean).join(", ")}</p>
      <SplitBoard match={match} height={180} />
      <p className="serif ft-player-name">{name}</p>
      <div className="ft-time">
        <div aria-hidden>{marks(of).map((s) => <i key={s} data-played={s < at || undefined} style={{ height: s % 15 === 0 ? "68%" : s % 5 === 0 ? "46%" : "30%", left: `${(s / of) * 100}%` }} />)}<b style={{ left: `${(at / of) * 100}%` }} /></div>
        <input type="range" min={0} max={of} step={1} value={Math.round(at)} aria-label="Show progress" aria-valuetext={`${clock(at)} of ${clock(of)}`} onChange={(e) => seek(Number(e.target.value))} />
      </div>
      <p className="ft-times"><span>{clock(at)}</span><span>−{clock(of - at)}</span></p>
      <div className="ft-transport"><Skip back onClick={() => seek(at - 15)} /><PlayButton size={80} playing={playing} onClick={onToggle} /><Skip onClick={() => seek(at + 15)} /></div>
      <div role="group" aria-label="Playback speed" className="ft-speeds">{[0.75, 1, 1.25, 1.5, 2].map((r) => <button key={r} type="button" aria-pressed={r === speed} onClick={() => onSpeed?.(r)}>{r}x</button>)}</div>
      <p className="ft-credit"><span>AI Pundits write from checked match data.</span> <span>Synthetic voice. No broadcast audio.</span></p>
    </section>
  );
}

const TITLES = { club: "club-name", pundit: "pundit-name", page: "page-title", part: "heading", article: "article", section: "section" };
export function Headline({ size = "page", as = "h2", className, ...rest }) {
  const T = as;
  return <T className={classes("ft-headline serif", TITLES[size] && `ft-headline--${size}`, className)} {...rest} />;
}

export function Button({ label, variant = "send", pressed, href, className, ...rest }) {
  const c = classes("ft-button", `ft-button--${variant}`, className);
  return href ? <a className={c} href={href} {...rest}>{label}</a> : <button type="button" className={c} aria-pressed={pressed} {...rest}>{label}</button>;
}

export function Link({ className, ...rest }) {
  return rest.href ? <a className={classes("ft-link", className)} {...rest} /> : <button type="button" className={classes("ft-link", className)} {...rest} />;
}

export function Rows({ className, ...rest }) { return <div className={classes("ft-rows", className)} {...rest} />; }
/** With a match, a row starts with two small blocks in the two clubs' colours, as the website's lists do. */
export function Row({ over, title, match, picture, children }) {
  const pair = match && splitGrounds(plain(match.home), plain(match.away));
  return (
    <div className="ft-row">
      {pair ? <span className="ft-pair" aria-hidden><i style={{ background: pair.home.bg }} /><i style={{ background: pair.away.bg }} /></span> : picture}
      <div><small>{over}</small><strong>{title ?? (match && words(match))}</strong></div>
      {children}
    </div>
  );
}

export function Field({ label, error, id, ...rest }) {
  const own = React.useId(), at = id ?? own;
  return (
    <div className="ft-field">
      <label htmlFor={at}>{label}</label>
      <input id={at} aria-invalid={error ? true : undefined} aria-describedby={error ? `${at}-error` : undefined} {...rest} />
      {error && <p role="alert" id={`${at}-error`}>{error}</p>}
    </div>
  );
}

export function Notice({ title, error, children, action }) {
  return (
    <section className={classes("ft-notice", error && "ft-notice--error")} role={error ? "alert" : "status"}>
      {title && <h2 className="serif">{title}</h2>}
      <p>{children}</p>
      {action}
    </section>
  );
}

export function TabBar({ tabs = [["Today", "/"], ["Teams", "/following"], ["Settings", "/settings"]], current = "Today", onPick }) {
  return (
    <nav aria-label="Primary" className="ft-tabs">
      <ul>{tabs.map(([t, to]) => { const own = { "aria-current": t === current ? "page" : undefined, onClick: (e) => { onPick?.(t, e); if (typeof to === "function") to(e); } }; return <li key={t}>{typeof to === "string" ? <a href={to} {...own}><span>{t}</span></a> : <button type="button" {...own}><span>{t}</span></button>}</li>; })}</ul>
    </nav>
  );
}
