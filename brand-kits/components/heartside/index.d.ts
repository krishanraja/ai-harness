/* Heartside component props. Load tokens.css, bundle.css, React 18 and bundle.js: window.Heartside. */
import * as React from "react";

export interface HeadlineProps extends React.HTMLAttributes<HTMLDivElement> {
  /** `first` is the one headline at the top of the first page. `page` opens any other page. `gift` names a gift. */
  size?: "first" | "page" | "gift";
  /** The burgundy line under the headline, on a line of its own. */
  second?: React.ReactNode;
  as?: "h1" | "h2" | "h3";
}
export function Headline(props: HeadlineProps): JSX.Element;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  /** `stamp` is the one main button. `ink` is an outline beside it. `cream` is the main button on burgundy. */
  variant?: "stamp" | "ink" | "cream";
  /** With an address the button is a link. */
  href?: string;
  target?: string;
  rel?: string;
}
export function Button(props: ButtonProps): JSX.Element;

export function Link(props: React.AnchorHTMLAttributes<HTMLAnchorElement>): JSX.Element;

export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** One line of help under the field. */
  hint?: string;
  /** What is missing, in burgundy under the field. */
  error?: string;
}
export function Field(props: FieldProps): JSX.Element;

/** Rows and chips are real answers in a form. Give every answer to one question the same `name`. */
export interface PickProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** Lets a person choose more than one. */
  many?: boolean;
}
export function Row(props: PickProps): JSX.Element;
export function Chip(props: PickProps): JSX.Element;
export function Choices(props: { question: string; chips?: boolean; children: React.ReactNode; className?: string }): JSX.Element;

export interface GiftCardProps extends React.HTMLAttributes<HTMLElement> {
  name: string;
  picture: string;
  alt: string;
  /** Read it in the shop on the day. */
  price?: string;
  facts?: string;
  chosen?: boolean;
}
export function GiftCard(props: GiftCardProps): JSX.Element;

/** The dog's own words. `dog` signs the note. */
export function NoteCard(props: { dog: string; children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>): JSX.Element;

export function ReplyBubble(props: { from?: "buddy" | "customer"; children: React.ReactNode } & React.HTMLAttributes<HTMLParagraphElement>): JSX.Element;

export function OfferStrip(props: { top: string; deal?: string } & React.HTMLAttributes<HTMLDivElement>): JSX.Element;

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> { headline: string; picture: string; alt: string }
/** A post, 1080 by 1350. */
export function SocialCard(props: CardProps & { second?: string }): JSX.Element;
/** The last picture of an upright film, 1080 by 1920. */
export function EndCard(props: CardProps & { call?: string }): JSX.Element;

/** The dog mark, from 36 pixels up. `round` gives it the soft corners it has in the shop's header. */
export function Mark(props: { size?: number; round?: boolean; alt?: string } & React.HTMLAttributes<HTMLImageElement>): JSX.Element;
/** The guide in the shop, from 32 pixels up. */
export function Buddy(props: { size?: number; alt?: string } & React.HTMLAttributes<HTMLImageElement>): JSX.Element;
