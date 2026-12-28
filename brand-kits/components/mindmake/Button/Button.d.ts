import * as React from "react";
/** The action. Mint and bold for the one main choice, a hairline for the rest. */
export interface ButtonProps extends React.HTMLAttributes<HTMLElement> {
  variant?: "primary" | "quiet";
  /** default is 46px tall, small is 40px. */
  size?: "default" | "small";
  /** Draws a link when set. */
  href?: string;
  /** true for "→", or a sign of its own such as "↗" for a page elsewhere. */
  arrow?: boolean | string;
  disabled?: boolean;
  children?: React.ReactNode;
}
export function Button(props: ButtonProps): JSX.Element;
