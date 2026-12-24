import { degitCommand, LINKS } from '../starter-page/content';
import emberLogo from '../starter-page/logos/ember.svg';
import viteLogo from '../starter-page/logos/vite.svg';
import zephyrLogo from '../starter-page/logos/zephyr.svg';
import CopyButton from './copy-button';
import ExternalLink from './external-link';

const STACK = [
  { name: 'Ember', href: 'https://emberjs.com', logo: emberLogo },
  { name: 'Vite', href: 'https://vite.dev', logo: viteLogo },
  { name: 'Zephyr Cloud', href: LINKS.site, logo: zephyrLogo },
];

/** @type {import('@ember/component/template-only').TOC<{ Args: { slug: string } }>} */
const Hero = <template>
  <section class="zw-hero">
    <div class="zw-lockup">
      {{#each STACK as |item index|}}
        {{#if index}}<i aria-hidden="true">+</i>{{/if}}
        <ExternalLink @href={{item.href}}>
          <span class="zw-logo"><img src={{item.logo}} alt="" /></span>
          <span class="zw-sr">{{item.name}}</span>
        </ExternalLink>
      {{/each}}
    </div>
    <p class="zw-slug"><code>{{@slug}}</code> · Standalone starter</p>
    <h1>Ship Ember + Vite to the Edge in Seconds</h1>
    <p class="zw-tagline">
      Add one plugin. Every build becomes an immutable, versioned edge
      deployment with instant rollback. You keep your Vite config and your
      pipeline.
    </p>
    <ul class="zw-pills">
      {{#each STACK as |item|}}
        <li><span class="zw-logo"><img
              src={{item.logo}}
              alt=""
            /></span>{{item.name}}</li>
      {{/each}}
    </ul>
    <div class="zw-cli">
      <code><b>$</b> {{degitCommand @slug}}</code>
      <CopyButton @value={{degitCommand @slug}} />
    </div>
    <p class="zw-hint">
      Then run
      <code>pnpm install &amp;&amp; pnpm build</code>
      and open the live Zephyr URL from your terminal.
    </p>
  </section>
</template>;

export default Hero;
