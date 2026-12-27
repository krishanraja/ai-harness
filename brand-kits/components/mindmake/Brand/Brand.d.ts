import * as React from "react";
/** The logo as one drawing: the stepped blocks and the name. Its left edge sits on the page margin. */
export interface BrandProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href?: string;
  /** What is behind it. dark: ink. light: paper. black and white: one colour only. */
  ground?: "dark" | "light" | "black" | "white";
  /** Height in px. 26 in a masthead. Never so small that the name is under 91px wide, which is its size on a phone. Below that use markOnly. */
  height?: number;
  /** The blocks alone. */
  markOnly?: boolean;
}
export function Brand(props: BrandProps): JSX.Element;
