import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { BundlerConfig } from '../starter-page/content';
import { Icon } from './icon';

/** One side of the config diff. */
@Component({
  selector: 'app-config-pane',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'zw-pane', '[class]': '"zw-pane-" + side()' },
  template: `
    <div class="zw-pane-head">
      <svg appIcon="file" [size]="14"></svg>
      <code>{{ config().file }}</code>
      @if (side() === 'before') {
        <span class="zw-badge">Before</span>
      } @else {
        <span class="zw-badge zw-green">With Zephyr · +{{ added() }} lines</span>
      }
    </div>
    <div
      class="zw-code"
      tabindex="0"
      role="region"
      [attr.aria-label]="config().file + (side() === 'before' ? ', before' : ', with Zephyr')"
    >
      @for (line of lines(); track $index) {
        <span class="zw-line" [class]="line.changed ? 'zw-' + side() : ''">
          <i>{{ $index + 1 }}</i>
          <b>{{ line.changed ? (side() === 'before' ? '−' : '+') : '' }}</b>
          <code>{{ line.text }}</code>
        </span>
      }
    </div>
  `,
})
export class ConfigPane {
  readonly config = input.required<BundlerConfig>();
  readonly side = input.required<'before' | 'after'>();

  protected readonly lines = computed(() => {
    const [mark, hidden] = this.side() === 'before' ? ['-', '+'] : ['+', '-'];
    return this.config()
      .lines.filter((line) => !line.startsWith(hidden))
      .map((line) => ({ text: line.slice(1) || ' ', changed: line.startsWith(mark) }));
  });
  protected readonly added = computed(
    () => this.config().lines.filter((line) => line.startsWith('+')).length,
  );
}
