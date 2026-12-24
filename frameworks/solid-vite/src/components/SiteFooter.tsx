import { For } from 'solid-js';
import { FOOTER_COLUMNS, LINKS } from '../starter-page/content';
import { Brand } from './Brand';
import { ExternalLink } from './ExternalLink';

export function SiteFooter(props: { slug: string }) {
  return (
    <footer class="zw-footer">
      <div class="zw-footer-top">
        <div>
          <Brand />
          <p>The fastest way from a build to the edge. It works with the bundler you use today.</p>
        </div>
        <For each={FOOTER_COLUMNS}>
          {(column) => (
            <div>
              <h2>{column.title}</h2>
              <For each={column.links}>
                {(link) => <ExternalLink href={link.href}>{link.label}</ExternalLink>}
              </For>
            </div>
          )}
        </For>
      </div>
      <div class="zw-footer-end">
        <span>© {new Date().getFullYear()} Zephyr Cloud, Inc.</span>
        <code>{props.slug}</code>
        <ExternalLink href={LINKS.status} class="zw-badge">
          System status
        </ExternalLink>
      </div>
    </footer>
  );
}
