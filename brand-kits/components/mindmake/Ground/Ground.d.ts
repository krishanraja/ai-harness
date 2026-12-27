import * as React from "react";
/** A band of the page that brings its own ground. Everything inside it changes colour with it. */
export interface GroundProps extends React.HTMLAttributes<HTMLElement> {
  tone?: "ink" | "raise" | "paper";
  as?: keyof JSX.IntrinsicElements;
  /** The space above and below a section. On by default. */
  padded?: boolean;
  children?: React.ReactNode;
}
export function Ground(props: GroundProps): JSX.Element;
