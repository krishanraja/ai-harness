import * as React from "react";
/** The way in, floating at the foot of the window. One button and nothing else. */
export interface ActionBarProps {
  label?: string;
  onStart?: () => void;
  shown?: boolean;
  /** Fixed to the foot of the window, as on the site. */
  fixed?: boolean;
  style?: React.CSSProperties;
}
export function ActionBar(props: ActionBarProps): JSX.Element | null;
