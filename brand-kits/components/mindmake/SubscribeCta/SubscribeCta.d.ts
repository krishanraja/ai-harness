import * as React from "react";
/** The footer's way to stay close: Make Your Mind Up, our media channel. */
export interface SubscribeCtaProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> { href?: string; children?: React.ReactNode; }
export function SubscribeCta(props: SubscribeCtaProps): JSX.Element;
