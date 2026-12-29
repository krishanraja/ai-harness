/* Control Centre component props. Load tokens.css, bundle.css, React 18 and bundle.js: window.ControlCentre. */
import * as React from "react";

export interface DrawnProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** In pixels. The height follows. */
  width?: number;
  /** What a screen reader says. "Control Centre" if you leave it out. */
  alt?: string;
}
export function Mark(props: DrawnProps): JSX.Element;
export function Logo(props: DrawnProps): JSX.Element;

export interface HeadlineProps extends Omit<React.HTMLAttributes<HTMLHeadingElement>, "children"> {
  text: string;
  /** "page" if you leave it out. */
  size?: "first" | "page" | "name";
  /** The most lines a size may take before the next one down is tried. */
  lines?: number;
  as?: "h1" | "h2" | "h3";
}
export function Headline(props: HeadlineProps): JSX.Element;

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children">, Pick<React.AnchorHTMLAttributes<HTMLAnchorElement>, "target" | "rel" | "download"> {
  label: string;
  tone?: "main" | "line" | "quiet";
  size?: "small" | "normal" | "large";
  /** At the right edge: how long it takes, or a key. */
  hint?: string;
  /** Makes it a link that looks like a button. */
  href?: string;
}
export function Button(props: ButtonProps): JSX.Element;
export function Link(props: React.AnchorHTMLAttributes<HTMLAnchorElement>): JSX.Element;

export interface SectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: string;
  meta?: React.ReactNode;
  as?: "h2" | "h3";
}
export function Section(props: SectionProps): JSX.Element;

export interface RowProps extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "onClick"> {
  title: string;
  sub?: React.ReactNode;
  meta?: React.ReactNode;
  tone?: "waiting" | "late" | "main" | "quiet";
  /** The row that is open now. */
  current?: boolean;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}
export function Row(props: RowProps): JSX.Element;

export interface MeterProps extends React.HTMLAttributes<HTMLSpanElement> {
  done: number;
  of: number;
  /** The same in words, such as "3 of 5 posts". */
  label: string;
}
export function Meter(props: MeterProps): JSX.Element;

export interface MoveProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** A few words over the sentence. */
  head?: string;
  text: string;
  press: ButtonProps;
  /** A link or a quiet button beside the main one. */
  more?: React.ReactNode;
  meta?: React.ReactNode;
  as?: "h1" | "h2";
}
export function Move(props: MoveProps): JSX.Element;

export interface Choice {
  id: string;
  label: string;
  count?: number;
  /** Only in the days of a week: something in it was missed. */
  late?: boolean;
}
export interface SegmentsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** What is being switched, for a screen reader. */
  label: string;
  items: Choice[];
  value: string;
  onChange?: (id: string) => void;
  kind?: "words" | "days";
  size?: "place" | "normal";
}
export function Segments(props: SegmentsProps): JSX.Element;

export type ChipsProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> & { label: string; items: Choice[] } & (
  | { many?: false; value: string | null; onChange?: (id: string) => void }
  | { many: true; value: string[]; onChange?: (ids: string[]) => void }
);
export function Chips(props: ChipsProps): JSX.Element;

export interface SliderProps {
  label: string;
  value: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Straight after the figure. "%" if you leave it out. */
  unit?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}
export function Slider(props: SliderProps): JSX.Element;

export interface NoticeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The start of the sentence "... could not be loaded." */
  what: string;
  line?: string;
  onRetry?: () => Promise<unknown> | void;
  tone?: "main" | "line";
  as?: "h1" | "h2" | "h3";
  /** Another way on, after the button. */
  more?: React.ReactNode;
}
export function Notice(props: NoticeProps): JSX.Element;

/** One place, product or tool. Give it an address, something to do, or both. */
export interface Stop {
  id: string;
  label: string;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** A word under the label, for a product. */
  state?: string;
  tone?: "late" | "waiting";
  /** Extra bold. */
  strong?: boolean;
}
export interface RailProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  places: Stop[];
  /** The id of the open one. */
  current?: string;
  products?: Stop[];
  more?: Stop[];
  foot?: Stop[];
}
export function Rail(props: RailProps): JSX.Element;
export interface DockProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  lead: Stop;
  keys?: string;
  tools: Stop[];
}
export function Dock(props: DockProps): JSX.Element;
export interface PhoneBarProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  items: Stop[];
  current?: string;
}
export function PhoneBar(props: PhoneBarProps): JSX.Element;

export function ShareCard(props: Omit<React.HTMLAttributes<HTMLDivElement>, "children">): JSX.Element;
