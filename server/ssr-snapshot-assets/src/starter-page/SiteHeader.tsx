import { LINKS } from './content';
import { ExternalLink } from './ExternalLink';
import { Icon } from './Icon';
import { ZephyrLogo } from './Logos';

export function SiteHeader() {
  return (
    <header className="zw-nav">
      <Brand />
      <span className="zw-edge">Always on edge</span>
      <nav aria-label="Zephyr Cloud">
        <ExternalLink href={LINKS.docs}>Docs</ExternalLink>
        <ExternalLink href={LINKS.dashboard}>Dashboard</ExternalLink>
        <ExternalLink href={LINKS.examples}>Examples</ExternalLink>
      </nav>
      <ExternalLink href={LINKS.dashboard} className="zw-button zw-primary">
        <Icon name="rocket" />
        Deploy Free
      </ExternalLink>
    </header>
  );
}

export function Brand() {
  return (
    <ExternalLink href={LINKS.site} className="zw-brand">
      <span className="zw-mark">
        <ZephyrLogo />
      </span>
      Zephyr Cloud
    </ExternalLink>
  );
}
