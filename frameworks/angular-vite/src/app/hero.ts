import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { degitCommand, LINKS } from '../starter-page/content';
import angularLogo from '../starter-page/logos/angular.svg';
import typescriptLogo from '../starter-page/logos/typescript.svg';
import viteLogo from '../starter-page/logos/vite.svg';
import zephyrLogo from '../starter-page/logos/zephyr.svg';
import { CopyButton } from './copy-button';

const ANGULAR = { name: 'Angular', href: 'https://angular.dev', logo: angularLogo };
const VITE = { name: 'Vite', href: 'https://vite.dev', logo: viteLogo };
const TYPESCRIPT = { name: 'TypeScript', logo: typescriptLogo };
const ZEPHYR = { name: 'Zephyr Cloud', href: LINKS.site, logo: zephyrLogo };

@Component({
  selector: 'section[appHero]',
  imports: [CopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'zw-hero' },
  template: `
    <div class="zw-lockup">
      @for (item of lockup; track item.name) {
        @if (!$first) {
          <i aria-hidden="true">+</i>
        }
        <a [href]="item.href" target="_blank" rel="noreferrer">
          <span class="zw-logo"><img [src]="item.logo" alt="" /></span>
          <span class="zw-sr">{{ item.name }}</span>
        </a>
      }
    </div>
    <p class="zw-slug"><code>{{ slug() }}</code> · Standalone starter</p>
    <h1>Ship Angular + Vite to the Edge in Seconds</h1>
    <p class="zw-tagline">
      Add one plugin. Every build becomes an immutable, versioned edge deployment with instant
      rollback. You keep your Vite config and your pipeline.
    </p>
    <ul class="zw-pills">
      @for (item of pills; track item.name) {
        <li><span class="zw-logo"><img [src]="item.logo" alt="" /></span>{{ item.name }}</li>
      }
    </ul>
    <div class="zw-cli">
      <code><b>$</b> {{ command() }}</code>
      <button [appCopy]="command()"></button>
    </div>
    <p class="zw-hint">
      Then run <code>pnpm install &amp;&amp; pnpm build</code> and open the live Zephyr URL from
      your terminal.
    </p>
  `,
})
export class Hero {
  readonly slug = input.required<string>();

  protected readonly lockup = [ANGULAR, VITE, ZEPHYR];
  protected readonly pills = [ANGULAR, VITE, TYPESCRIPT, ZEPHYR];
  protected readonly command = computed(() => degitCommand(this.slug()));
}
