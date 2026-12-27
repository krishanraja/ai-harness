import * as React from "react";
/** A quiet way on. A line grows under it when it is pointed at. Draws a button when it has no address. */
export interface LinkProps extends React.HTMLAttributes<HTMLElement> {
  href?: string;
  /** true for "→", or a sign of its own such as "↗". */
  arrow?: boolean | string;
  children?: React.ReactNode;
}
export function Link(props: LinkProps): JSX.Element;
/** The name this had until December 2026. */
