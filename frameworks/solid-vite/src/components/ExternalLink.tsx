import type { JSX } from '@solidjs/web';

export function ExternalLink(props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a target="_blank" rel="noreferrer" {...props} />;
}
