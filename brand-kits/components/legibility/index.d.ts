/* Legibility component props. Load tokens.css, bundle.css, React 18 and bundle.js: window.Legibility. */
import * as React from "react";

/** The top of a page: the logo, the links and one account button. */
export interface HeaderProps {
  /** Each link is its words and its address, or what it does when it is pressed. */
  links?: [text: string, to: string | (() => void)][];
  action?: string;
  home?: string;
  /** What the account button does, or the address it goes to. */
  onAct?: string | (() => void);
}
export function Header(props: HeaderProps): JSX.Element;

/** The end of a page. The children are the small line under the sentence. */
export interface FooterProps {
  line?: string;
  /** Each list is its name and its links. Leave out the address for words that go nowhere. */
  lists?: [title: string, links: [text: string, to?: string | (() => void)][]][];
  children?: React.ReactNode;
}
export function Footer(props: FooterProps): JSX.Element;

/** One strip of a page, the full width of the window. */
export interface BandProps extends React.HTMLAttributes<HTMLElement> {
  ground?: "white" | "ink" | "gold";
  /** A 3 pixel ink line on top, for a white band under another white band. */
  ruled?: boolean;
}
export function Band(props: BandProps): JSX.Element;

export interface HeadlineProps extends React.HTMLAttributes<HTMLHeadingElement> {
  size?: "opening" | "band" | "section" | "small";
  as?: "h1" | "h2" | "h3";
}
export function Headline(props: HeadlineProps): JSX.Element;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: "ink" | "gold" | "outline";
  size?: "large" | "small";
  /** Makes it a link that looks like a button. */
  href?: string;
}
export function Button(props: ButtonProps): JSX.Element;

export function Link(props: React.AnchorHTMLAttributes<HTMLAnchorElement>): JSX.Element;

/** A real Code 128 barcode. */
export interface BarcodeProps {
  /** Printable letters, figures and signs only. Anything else draws nothing. */
  text: string;
  /** Writes the address under the bars. */
  letters?: boolean;
  /** For when the same address is in words beside it, so a screen reader skips the drawing. */
  decorative?: boolean;
  className?: string;
}
export function Barcode(props: BarcodeProps): JSX.Element | null;

/** Three bars on a base, in the colour of the text around it. Size it by height. */
export function Mark(props: { className?: string }): JSX.Element;

export interface CheckFormProps {
  label?: string;
  hint?: string;
  placeholder?: string;
  action?: string;
  /** The button's words while busy. */
  working?: string;
  busy?: boolean;
  error?: string;
  defaultValue?: string;
  onCheck?: (address: string) => void;
  /** A small line under the form. */
  children?: React.ReactNode;
}
export function CheckForm(props: CheckFormProps): JSX.Element;

export interface ResultCardProps {
  host: string;
  /** For example "2026-12-27 10:28 UTC". */
  checked: string;
  headline: string;
  guidance: React.ReactNode;
  evidence: string;
  verdict: string;
  method: string;
  /** What to do next, when the read was stopped. */
  next?: React.ReactNode;
  barcode?: boolean;
}
export function ResultCard(props: ResultCardProps): JSX.Element;

/** One very large figure. Put it in a Band with ground="ink". */
export interface FigureProps { value: string; title: string; children?: React.ReactNode }
export function Figure(props: FigureProps): JSX.Element;

export function Plans(props: { children?: React.ReactNode }): JSX.Element;
export interface PlanProps {
  name: string;
  price: string;
  includes?: string[];
  /** The plan's allowance divided by 1,000. One block is drawn for each. */
  thousands?: number;
  action: string;
  variant?: "ink" | "outline";
  onAct?: () => void;
}
export function Plan(props: PlanProps): JSX.Element;

export interface QuestionsProps { items: { q: string; a: React.ReactNode; open?: boolean }[] }
export function Questions(props: QuestionsProps): JSX.Element;

export interface FactsProps { facts: [name: string, what: React.ReactNode][] }
export function Facts(props: FactsProps): JSX.Element;

export function Rows(props: { children?: React.ReactNode }): JSX.Element;
export interface RowProps { title: string; aside?: string; href?: string; children?: React.ReactNode }
export function Row(props: RowProps): JSX.Element;

/** Commands and examples. large is for one command that carries an ink band. */
export interface CodeBlockProps { children: string; label?: string; large?: boolean }
export function CodeBlock(props: CodeBlockProps): JSX.Element;

export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label: string; hint?: string; error?: string }
export function Field(props: FieldProps): JSX.Element;

export interface NoticeProps { tone?: "note" | "error"; title: string; children?: React.ReactNode }
export function Notice(props: NoticeProps): JSX.Element;
