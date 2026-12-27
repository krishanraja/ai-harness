import * as React from "react";
/** Six drawings on one 48-unit grid, each with one meaning and one mint part. They move a little, and stop for anyone who asks for less motion. */
export interface InstrumentProps {
  /** gauge: price. recorder: product. flap: positioning. drawer: the brain remembering. rail: people and handing over. levels: the ladder and the habit. */
  kind: "gauge" | "recorder" | "flap" | "drawer" | "rail" | "levels";
  /** Read aloud only when the drawing is the only thing in its place. */
  label?: string;
  /** px. 40 on a card, 36 beside a heading, 54 at the head of a section, never under 26. */
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}
export function Instrument(props: InstrumentProps): JSX.Element;
