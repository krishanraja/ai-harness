import * as React from "react";
/** Six drawings on one 48-unit grid, each with one meaning and one mint part. They move a little, and stop for anyone who asks for less motion. */
export interface InstrumentProps {
  /** gauge: a price, or anything read off a dial. recorder: something built that keeps working. flap: a change in how a company describes itself. drawer: something the AI brain remembers. rail: work handed from one person to another. levels: something a reader gets better at step by step. */
  kind: "gauge" | "recorder" | "flap" | "drawer" | "rail" | "levels";
  /** Read aloud only when the drawing is the only thing in its place. */
  label?: string;
  /** px. 40 on a card, 36 beside a heading, 54 at the head of a section, never under 26. */
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}
export function Instrument(props: InstrumentProps): JSX.Element;
