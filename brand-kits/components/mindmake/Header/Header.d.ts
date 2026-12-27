import * as React from "react";
/** The masthead: the logo, the way to the AI brain, and the toolkit. It has no menu. */
export interface HeaderProps {
  /** brain: "Your AI brain". start: "Start your brief", on the AI brain page itself. */
  action?: "brain" | "start";
  current?: "toolkit";
  onStart?: () => void;
  /** Fixed to the top of the window, as on the site. Off by default so it can be placed. */
  fixed?: boolean;
  style?: React.CSSProperties;
}
export function Header(props: HeaderProps): JSX.Element;
