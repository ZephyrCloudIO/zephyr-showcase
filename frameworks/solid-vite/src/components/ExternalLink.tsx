import type { JSX } from 'solid-js';

export function ExternalLink(props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a target="_blank" rel="noreferrer" {...props} />;
}
