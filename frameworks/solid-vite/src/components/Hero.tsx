import { For, Show } from 'solid-js';
import { degitCommand, LINKS } from '../starter-page/content';
import solidLogo from '../starter-page/logos/solid.svg';
import typescriptLogo from '../starter-page/logos/typescript.svg';
import viteLogo from '../starter-page/logos/vite.svg';
import zephyrLogo from '../starter-page/logos/zephyr.svg';
import { CopyButton } from './CopyButton';
import { ExternalLink } from './ExternalLink';

const SOLID = { name: 'Solid', href: 'https://www.solidjs.com', logo: solidLogo };
const VITE = { name: 'Vite', href: 'https://vite.dev', logo: viteLogo };
const TYPESCRIPT = { name: 'TypeScript', logo: typescriptLogo };
const ZEPHYR = { name: 'Zephyr Cloud', href: LINKS.site, logo: zephyrLogo };

export function Hero(props: { slug: string }) {
  const command = () => degitCommand(props.slug);

  return (
    <section class="zw-hero">
      <div class="zw-lockup">
        <For each={[SOLID, VITE, ZEPHYR]}>
          {(item, index) => (
            <>
              <Show when={index() > 0}>
                <i aria-hidden="true">+</i>
              </Show>
              <ExternalLink href={item.href}>
                <span class="zw-logo">
                  <img src={item.logo} alt="" />
                </span>
                <span class="zw-sr">{item.name}</span>
              </ExternalLink>
            </>
          )}
        </For>
      </div>
      <p class="zw-slug">
        <code>{props.slug}</code> · Standalone starter
      </p>
      <h1>Ship Solid + Vite to the Edge in Seconds</h1>
      <p class="zw-tagline">
        Add one plugin. Every build becomes an immutable, versioned edge deployment with instant
        rollback. You keep your Vite config and your pipeline.
      </p>
      <ul class="zw-pills">
        <For each={[SOLID, VITE, TYPESCRIPT, ZEPHYR]}>
          {(item) => (
            <li>
              <span class="zw-logo">
                <img src={item.logo} alt="" />
              </span>
              {item.name}
            </li>
          )}
        </For>
      </ul>
      <div class="zw-cli">
        <code>
          <b>$</b> {command()}
        </code>
        <CopyButton value={command()} />
      </div>
      <p class="zw-hint">
        Then run <code>pnpm install && pnpm build</code> and open the live Zephyr URL from your
        terminal.
      </p>
    </section>
  );
}
