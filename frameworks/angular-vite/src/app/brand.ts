import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LINKS } from '../starter-page/content';
import zephyrLogo from '../starter-page/logos/zephyr.svg';

@Component({
  selector: 'a[appBrand]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'zw-brand', href: LINKS.site, target: '_blank', rel: 'noreferrer' },
  template: `<span class="zw-mark"><img [src]="logo" alt="" /></span>Zephyr Cloud`,
})
export class Brand {
  protected readonly logo = zephyrLogo;
}
