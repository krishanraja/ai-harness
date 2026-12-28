/* Full Time component props. Load tokens.css, bundle.css, React 18 and bundle.js: window.FullTime. */
import * as React from "react";

/** One real match. Spell each club as fulltime.fm does. Leave out the score before the match has finished. */
export interface Match {
  home: string;
  away: string;
  score?: [home: number, away: number] | null;
  /** Any short text. The same seed always draws the same seal and the same cover. */
  seed?: string;
}
export type Pundit = "The Reporter" | "The Gaffer" | "The Numbers Guy" | "The Romantic" | "The Doomer" | "The Wind-Up";

/** The two clubs' colours, their names and the score. The website's own drawing, without the club badges. */
export interface SplitBoardProps extends React.HTMLAttributes<HTMLDivElement> {
  match: Match;
  /** In pixels, or any CSS height. 340 unless you say. */
  height?: number | string;
}
export function SplitBoard(props: SplitBoardProps): JSX.Element;

/** The score in its woven ring. */
export interface MatchSealProps extends React.HTMLAttributes<HTMLDivElement> {
  match: Match;
  /** In pixels. 240 unless you say. */
  size?: number;
}
export function MatchSeal(props: MatchSealProps): JSX.Element;

/** The picture for one AI Pundit's show. */
export interface PunditCoverProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: Pundit;
  match?: Match;
  width?: number | string;
  height?: number | string;
}
export function PunditCover(props: PunditCoverProps): JSX.Element;

/** Six covers in a row, with the chosen name and line. Without a value it keeps its own choice, starting with the first AI Pundit who has a show. */
export interface PunditPickerProps {
  match?: Match;
  value?: Pundit;
  onPick?: (name: Pundit) => void;
  /** The AI Pundits with a show for this match. The others are dark and cannot be picked. All six unless you say. */
  available?: Pundit[];
  /** Unless you say, "This match’s AI Pundit" for one show and "Pick your AI Pundit" for more. */
  label?: string;
}
export function PunditPicker(props: PunditPickerProps): JSX.Element;

/** Play and pause. Unless you say, it takes `--play-button` from tokens.css: 76 pixels in a window 900 tall, 62 on a phone. */
export interface PlayButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  playing?: boolean;
  /** In pixels, or any CSS size. */
  size?: number | string;
}
export function PlayButton(props: PlayButtonProps): JSX.Element;

/** A slider for the time, in seconds. */
export interface ProgressProps {
  at: number;
  of: number;
  state?: "Ready" | "Loading" | "Playing" | "Paused" | "Resume" | "Retry" | "Replay";
  label?: string;
  onSeek?: (seconds: number) => void;
}
export function Progress(props: ProgressProps): JSX.Element;

/** The small player at the foot of a page. */
export interface MiniPlayerProps {
  match: Match;
  name: Pundit;
  state?: "Playing" | "Loading" | "Paused" | "Replay" | "Retry";
  at?: number;
  of?: number;
  onToggle?: () => void;
  onOpen?: () => void;
}
export function MiniPlayer(props: MiniPlayerProps): JSX.Element;

/** The whole player. Times are in seconds. */
export interface FullPlayerProps {
  match: Match;
  name: Pundit;
  date?: string;
  competition?: string;
  status?: string;
  at?: number;
  of: number;
  playing?: boolean;
  speed?: 0.75 | 1 | 1.25 | 1.5 | 2;
  onSeek?: (seconds: number) => void;
  onToggle?: () => void;
  onSpeed?: (speed: number) => void;
  onClose?: () => void;
}
export function FullPlayer(props: FullPlayerProps): JSX.Element;

/** A name, a score or a heading in the serif. */
export interface HeadlineProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** `article` and `section` are for a longer page. They bring their own space above. */
  size?: "club" | "pundit" | "page" | "part" | "article" | "section";
  as?: "h1" | "h2" | "h3" | "p";
}
export function Headline(props: HeadlineProps): JSX.Element;

/** The one main action on a page, the button that sends a form, or one of several choices. */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: "send" | "choice";
  /** Whether this choice is the chosen one. */
  pressed?: boolean;
  href?: string;
}
export function Button(props: ButtonProps): JSX.Element;

/** An underlined action. With an address it is a link, and without one it is a button. */
export type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & React.ButtonHTMLAttributes<HTMLButtonElement>;
export function Link(props: LinkProps): JSX.Element;

/** Rows between thin lines. */
export function Rows(props: React.HTMLAttributes<HTMLDivElement>): JSX.Element;
export interface RowProps {
  over: React.ReactNode;
  title?: React.ReactNode;
  match?: Match;
  picture?: React.ReactNode;
  children?: React.ReactNode;
}
export function Row(props: RowProps): JSX.Element;

/** One thing to type. */
export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}
export function Field(props: FieldProps): JSX.Element;

/** A message in the page. */
export interface NoticeProps {
  title?: string;
  error?: boolean;
  action?: React.ReactNode;
  children: React.ReactNode;
}
export function Notice(props: NoticeProps): JSX.Element;

/** The places in Full Time, along the foot of a phone. */
export interface TabBarProps {
  /** Each place is its name and its address, or what it does when it is pressed. */
  tabs?: [name: string, to: string | (() => void)][];
  current?: string;
  onPick?: (name: string, event: React.MouseEvent) => void;
}
export function TabBar(props: TabBarProps): JSX.Element;
