import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LINKS } from '../starter-page/content';
import { Brand } from './brand';
import { Icon } from './icon';

@Component({
  selector: 'header[appSiteHeader]',
  imports: [Brand, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'zw-nav' },
  template: `
    <a appBrand></a>
    <span class="zw-edge">Always on edge</span>
    <nav aria-label="Zephyr Cloud">
      <a [href]="links.docs" target="_blank" rel="noreferrer">Docs</a>
      <a [href]="links.dashboard" target="_blank" rel="noreferrer">Dashboard</a>
      <a [href]="links.examples" target="_blank" rel="noreferrer">Examples</a>
    </nav>
    <a [href]="links.dashboard" target="_blank" rel="noreferrer" class="zw-button zw-primary">
      <svg appIcon="rocket"></svg>
      Deploy Free
    </a>
  `,
})
export class SiteHeader {
  protected readonly links = LINKS;
}
