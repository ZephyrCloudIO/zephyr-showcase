import { Fragment, type ReactNode } from 'react';
import { degitCommand, LINKS } from './content';
import { CopyButton } from './CopyButton';
import { ExternalLink } from './ExternalLink';
import { TypeScriptLogo, ZephyrLogo } from './Logos';

export interface StackItem {
  name: string;
  href: string;
  logo: ReactNode;
}

interface HeroProps {
  headline: string;
  tagline: string;
  slug: string;
  stack: StackItem[];
}

const ZEPHYR: StackItem = { name: 'Zephyr Cloud', href: LINKS.site, logo: <ZephyrLogo /> };

export function Hero({ headline, tagline, slug, stack }: HeroProps) {
  const command = degitCommand(slug);

  return (
    <section className="zw-hero">
      <div className="zw-lockup">
        {[...stack, ZEPHYR].map(({ name, href, logo }, index) => (
          <Fragment key={name}>
            {index > 0 && <i aria-hidden="true">+</i>}
            <ExternalLink href={href}>
              <span className="zw-logo">{logo}</span>
              <span className="zw-sr">{name}</span>
            </ExternalLink>
          </Fragment>
        ))}
      </div>
      <p className="zw-slug">
        <code>{slug}</code> · Standalone starter
      </p>
      <h1>{headline}</h1>
      <p className="zw-tagline">{tagline}</p>
      <ul className="zw-pills">
        {[...stack, { name: 'TypeScript', logo: <TypeScriptLogo /> }, ZEPHYR].map(
          ({ name, logo }) => (
            <li key={name}>
              <span className="zw-logo">{logo}</span>
              {name}
            </li>
          )
        )}
      </ul>
      <div className="zw-cli">
        <code>
          <b>$</b> {command}
        </code>
        <CopyButton value={command} />
      </div>
      <p className="zw-hint">
        Then run <code>pnpm install && pnpm build</code> and open the live Zephyr URL from your
        terminal.
      </p>
    </section>
  );
}
