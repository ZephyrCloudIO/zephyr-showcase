import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ICONS, type IconName } from '../starter-page/content';

/** Draws an icon in the <svg> element that has this attribute. */
@Component({
  selector: 'svg[appIcon]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.width]': 'size()',
    '[attr.height]': 'size()',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  },
  template: `<svg:path [attr.d]="path()" />`,
})
export class Icon {
  readonly appIcon = input.required<IconName>();
  readonly size = input(16);

  protected readonly path = computed(() => ICONS[this.appIcon()]);
}
