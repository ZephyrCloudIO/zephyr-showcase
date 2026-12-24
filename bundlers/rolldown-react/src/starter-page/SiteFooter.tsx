import { useState } from 'react';
import { FOOTER_COLUMNS, LINKS } from './content';
import { ExternalLink } from './ExternalLink';
import { Brand } from './SiteHeader';

export function SiteFooter({ slug }: { slug: string }) {
  // Read the date during render. Cloudflare Workers return 1970 for a date in module scope.
  const [year] = useState(() => new Date().getFullYear());

  return (
    <footer className="zw-footer">
      <div className="zw-footer-top">
        <div>
          <Brand />
          <p>The fastest way from a build to the edge. It works with the bundler you use today.</p>
        </div>
        {FOOTER_COLUMNS.map(({ title, links }) => (
          <div key={title}>
            <h2>{title}</h2>
            {links.map(({ label, href }) => (
              <ExternalLink key={href} href={href}>
                {label}
              </ExternalLink>
            ))}
          </div>
        ))}
      </div>
      <div className="zw-footer-end">
        <span>© {year} Zephyr Cloud, Inc.</span>
        <code>{slug}</code>
        <ExternalLink href={LINKS.status} className="zw-badge">
          System status
        </ExternalLink>
      </div>
    </footer>
  );
}
