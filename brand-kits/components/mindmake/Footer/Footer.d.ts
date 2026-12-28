import * as React from "react";
/** The one footer: the logo, the statement, the media channel, every page, the legal pair and the companies. */
export interface FooterProps {
  onStart?: () => void;
  /** "Start building your AI brain" unless a page says otherwise. */
  startLabel?: string;
  year?: number;
  style?: React.CSSProperties;
}
export function Footer(props: FooterProps): JSX.Element;
