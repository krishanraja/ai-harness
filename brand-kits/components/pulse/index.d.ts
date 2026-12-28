/* Pulse component props. Load tokens.css, bundle.css, React 18 and bundle.js: window.Pulse. */
import * as React from "react";

/** One level of the index. A level is always shown as a word with its shape. */
export type Level = "Contracting" | "Cooling" | "Stable" | "Growing" | "Surging";

/** What the site publishes for one day, with the seven days up to it. */
export interface PulseData {
  /** The day of the reading, as YYYY-MM-DD. */
  asOf: string;
  today: {
    overall: number;
    range?: { low: number; high: number } | null;
    /** The change from 30 days before. Null when there is no reading to compare with. */
    delta30d: number | null;
    demand: { score: number; delta30d: number | null };
    supply: { score: number | null; delta30d: number | null };
    culture: { score: number | null; delta30d: number | null };
  };
  /** The share of the reading each pillar carries, adding up to 1. */
  weights: { demand: number; supply: number; culture: number };
  weightKnown?: boolean;
  receipt?: { possible: number; count: number; link: number; votes: { source: string; date: string; carried: boolean }[] } | null;
  days?: { date: string; overall: number; range: { low: number; high: number } | null; coverage: number; votes: { source: string; pillar: "demand" | "supply" | "culture"; value: number; date: string; carried: boolean }[] }[];
  monthly: { months: string[]; dates: string[]; confidence: number[]; overall: number[]; demand: number[]; supply: (number | null)[]; culture: (number | null)[] };
}

export interface HeadlineProps extends React.HTMLAttributes<HTMLHeadingElement> {
  size?: "index-title" | "page-title" | "section-large" | "section";
  as?: "h1" | "h2" | "h3";
}
export function Headline(props: HeadlineProps): JSX.Element;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, Pick<React.AnchorHTMLAttributes<HTMLAnchorElement>, "target" | "rel" | "download" | "hrefLang"> {
  label: string;
  /** Paper is for a field of ink, class="on-ink". */
  variant?: "ink" | "line" | "paper";
  /** Makes it a link that looks like a button. Everything else you pass goes with it. */
  href?: string;
  /** An arrow after the words, for a button that opens another page. */
  arrow?: boolean;
}
export function Button(props: ButtonProps): JSX.Element;

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** A bold link with an arrow, on a line of its own. */
  action?: boolean;
}
export function Link(props: LinkProps): JSX.Element;

export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  /** Joins an arrow button to the box. These words name the button for a screen reader. */
  ask?: string;
}
export function Field(props: FieldProps): JSX.Element;

export interface NoticeProps {
  children: React.ReactNode;
  action?: string;
  onAct?: () => void;
}
export function Notice(props: NoticeProps): JSX.Element;

/** A numbered ruler from 0 to 100 with a sheet under it. The children are Rows. */
export interface ScaleProps {
  /** A heading in the column of names. */
  title?: React.ReactNode;
  /** Writes the five levels over the ruler. Use it with names={false}. */
  zones?: boolean;
  /** The level to pick out in bold, with its shape. */
  level?: Level;
  lines?: "none" | "edges" | "tens" | "fives";
  band?: { low: number; high: number };
  /** Draws an upright line down the sheet. */
  reading?: number;
  /** Draws a broken upright line down the sheet, with its name and figure under it. */
  average?: number;
  /** False leaves out the column of names, for a scale on its own. */
  names?: boolean;
  children?: React.ReactNode;
}
export function Scale(props: ScaleProps): JSX.Element;

export interface RowProps {
  name: string;
  note?: string;
  /** The figure as it is written. */
  value: number | string | null;
  /** Where the mark stands, when the figure is written as words. */
  at?: number;
  kind?: "input" | "pillar";
  /** The share of the reading a pillar carries, from 0 to 100. */
  weight?: number;
  /** The day an older figure comes from. Its mark is hollow. */
  carriedFrom?: string;
  /** Marks the one row a person has chosen, on the colour `select`. */
  chosen?: boolean;
}
export function Row(props: RowProps): JSX.Element;

export interface ReadingProps {
  data: PulseData;
  /** The shorter words the site uses on a phone. */
  compact?: boolean;
  onRefresh?: () => void;
}
export function Reading(props: ReadingProps): JSX.Element;

export interface CitationBandProps {
  data: PulseData;
}
export function CitationBand(props: CitationBandProps): JSX.Element | null;

export interface VoteChartProps {
  /** Null draws the empty chart the site shows while a reading loads. */
  data: PulseData | null;
  onShowMethodology?: () => void;
}
export function VoteChart(props: VoteChartProps): JSX.Element;

export interface SevenDaysProps {
  data: PulseData | null;
  /** Leaves the voting inputs out of the key, as the site does on a phone. */
  mobile?: boolean;
}
export function SevenDays(props: SevenDaysProps): JSX.Element;

export interface BadgeProps {
  /** The published reading. Null writes two dashes. */
  reading: number | null;
  size?: "line" | "card";
}
export function Badge(props: BadgeProps): JSX.Element;

/** Give each one an address, or something to do. With neither, pressing it does nothing. */
export interface Entry { label: string; href?: string; onAct?: () => void }
export interface HeaderProps {
  /** The views, in the site's order. The last one is Ask. */
  views?: Entry[];
  links?: Entry[];
  /** The label of the view that is open. */
  current?: string;
  /** For a page outside the index: one way back, in place of the views and links. */
  back?: Entry;
}
export function Header(props: HeaderProps): JSX.Element;
export interface PhoneBarProps {
  /** The same list as the Header's. It takes the first two and the last, and the Header's menu has the rest. */
  views?: Entry[];
  current?: string;
}
/** Shown under 1024 pixels, fixed to the foot of the window. */
export function PhoneBar(props: PhoneBarProps): JSX.Element;
export interface FooterProps { links?: Entry[] }
export function Footer(props: FooterProps): JSX.Element;

/** A mark at its place on a Scale: a dot is a value, a diamond is a pillar, a tick is a vote, a bar is the week before. */
export function Mark(props: { v: number; kind?: "dot" | "diamond" | "tick" | "bar"; hollow?: boolean; size?: "small" | "large" }): JSX.Element;
/** A band as a bar on a row. */
export function Whisker(props: { low: number; high: number; strong?: boolean }): JSX.Element;
/** The shape of a level, in the colour of the words around it. */
export function ZoneShape(props: { name: Level }): JSX.Element;
/** The mark beside the word Pulse. */
export function BandMark(): JSX.Element;
export function Arrow(): JSX.Element;
/** The level a reading falls in. */
export function zoneOf(reading: number): Level;
/** The reading published on 27 December 2026. */
export const reading20261227: PulseData;
