import { ChangeDetectionStrategy, Component, effect, input, linkedSignal } from '@angular/core';
import { Icon } from './icon';

type Status = 'ready' | 'copied' | 'failed';

/** Copies `appCopy` to the clipboard and shows the result for two seconds. */
@Component({
  selector: 'button[appCopy]',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { type: 'button', class: 'zw-button', '(click)': 'copy()' },
  template: `
    <svg appIcon="copy"></svg>
    <span aria-live="polite">
      @switch (status()) {
        @case ('copied') { Copied }
        @case ('failed') { Copy failed }
        @default { {{ label() }} }
      }
    </span>
  `,
})
export class CopyButton {
  readonly appCopy = input.required<string>();
  readonly label = input('Copy');

  /** A new value to copy sets the status to "ready" again. */
  protected readonly status = linkedSignal<string, Status>({
    source: this.appCopy,
    computation: () => 'ready',
  });

  constructor() {
    effect((onCleanup) => {
      if (this.status() === 'ready') return;
      const timer = setTimeout(() => this.status.set('ready'), 2000);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected async copy() {
    try {
      await navigator.clipboard.writeText(this.appCopy());
      this.status.set('copied');
    } catch {
      this.status.set('failed');
    }
  }
}
