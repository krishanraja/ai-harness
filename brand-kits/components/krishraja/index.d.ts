/* krishraja.com component props. Load tokens.css, bundle.css, React 18 and bundle.js: window.KrishRaja. */
import * as React from "react";

/** Wrap a page in this once. It turns the styles on and picks the laptop or phone sizes by the width of the window. */
export interface SiteProps { size?: "laptop" | "phone"; children?: React.ReactNode }
export function Site(props: SiteProps): JSX.Element;

/** One band of a page. */
export interface SectionProps {
  ground?: "white" | "sky" | "ink" | "mist";
  /** profile-section on any page that is not the homepage. */
  size?: "section" | "profile-section";
  title?: string;
  /** One sentence about the title, set on its right. */
  lead?: React.ReactNode;
  /** The title is there at once, with no bar. */
  still?: boolean;
  children?: React.ReactNode;
}
export function Section(props: SectionProps): JSX.Element;
export type InkSectionProps = Omit<SectionProps, "ground">;
export function InkSection(props: InkSectionProps): JSX.Element;

export interface HeadlineProps {
  text: string;
  /** On the homepage hero opens it, ask closes it and section is every other heading. On any other page: profile-title and profile-section. */
  size?: "hero" | "ask" | "section" | "profile-title" | "profile-section";
  as?: "h1" | "h2" | "p" | "span";
  still?: boolean;
  className?: string;
}
export function Headline(props: HeadlineProps): JSX.Element;

/** The line of type that opens a page other than the homepage. */
export interface BylineProps {
  /** What the page is about, such as "Speaking". */
  page: string;
  /** Where his name leads. */
  home?: string;
}
export function Byline(props: BylineProps): JSX.Element;
/** A mist panel beside the main words, such as a short biography. */
export interface AsideProps { title: string; children?: React.ReactNode }
export function Aside(props: AsideProps): JSX.Element;

export interface ButtonProps {
  /** Three or four words. In this piece, the homepage button, they never wrap. */
  label: string;
  /** white on ink, dark everywhere else. */
  tone?: "dark" | "white";
  /** With an address it is a link. Without one it is a button. */
  href?: string;
  external?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}
export function Button(props: ButtonProps): JSX.Element;

export interface LinkProps { label: string; href: string; external?: boolean; className?: string }
export function Link(props: LinkProps): JSX.Element;

export interface TabsProps {
  /** What is being chosen. Read aloud, not shown. */
  label: string;
  options: { id: string; label: string }[];
  value: string;
  onChange?: (id: string) => void;
}
export function Tabs(props: TabsProps): JSX.Element;

/** The list that holds rows of one kind. */
export interface RowsProps { kind?: "row" | "saying" | "talk"; children?: React.ReactNode }
export function Rows(props: RowsProps): JSX.Element;
export interface RowProps { title: string; detail?: string; href: string; external?: boolean }
export function Row(props: RowProps): JSX.Element;
export interface SayingRowProps { talk: string; line: string; onOpen?: () => void }
export function SayingRow(props: SayingRowProps): JSX.Element;
export interface TalkRowProps {
  title: string;
  description?: string;
  href: string;
  /** Only for a session that is still ahead, such as "Thursday 3 December". */
  date?: string;
  dateTime?: string;
}
export function TalkRow(props: TalkRowProps): JSX.Element;

/** The square box a form lives in. */
export interface PanelProps { title?: string; lead?: React.ReactNode; children?: React.ReactNode }
export function Panel(props: PanelProps): JSX.Element;
export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** A longer answer, this many lines tall. */
  lines?: number;
}
export function Field(props: FieldProps): JSX.Element;
export interface NoticeProps { kind: "done" | "problem" | "note"; 
  /** Only for done, where it is the heading. problem and note have none. */
  title?: string; children?: React.ReactNode }
export function Notice(props: NoticeProps): JSX.Element;

export interface SlashPortraitProps {
  src: string;
  alt: string;
  /** Which part of the photograph shows, such as "50% 22%". */
  position?: string;
  /** The words on sky at the left. Without them it is the photograph alone. */
  children?: React.ReactNode;
}
export function SlashPortrait(props: SlashPortraitProps): JSX.Element;

export interface ReceiptProps {
  /** "$55M P&L", or a range with an arrow, which is shown as "to". */
  figure: string;
  /** One or two whole numbers, drawn as that many bars. */
  units: number[];
  title: string;
  context?: string;
  children?: string;
}
export function Receipt(props: ReceiptProps): JSX.Element;
