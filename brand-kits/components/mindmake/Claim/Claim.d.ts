import * as React from "react";
/** The line a page is trying to leave behind, in mint. One to a page. */
export interface ClaimProps extends React.HTMLAttributes<HTMLElement> {
  as?: keyof JSX.IntrinsicElements;
  /** px, or any CSS length. 32 unless you say. */
  size?: number | string;
  children?: React.ReactNode;
}
export function Claim(props: ClaimProps): JSX.Element;
