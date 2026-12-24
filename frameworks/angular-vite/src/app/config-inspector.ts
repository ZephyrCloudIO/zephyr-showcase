import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { bundlerConfigs, CONFIG_VIEWS, type ConfigView } from '../starter-page/content';
import { ConfigPane } from './config-pane';
import { CopyButton } from './copy-button';
import { SectionHeading } from './section-heading';

@Component({
  selector: 'section[appConfigInspector]',
  imports: [ConfigPane, CopyButton, SectionHeading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'zw-section' },
  template: `
    <app-section-heading eyebrow="Integration inspector" heading="3 Lines to Edge">
      Pick your bundler and compare the config before and after Zephyr. For most bundlers, the
      change is one install, one import and one function call.
    </app-section-heading>

    <div class="zw-card zw-inspector">
      <div class="zw-toolbar">
        <fieldset class="zw-tabs">
          <legend>Bundler</legend>
          @for (item of configs; track item.id) {
            <label>
              <input
                type="radio"
                name="zw-bundler"
                [value]="item.id"
                [checked]="item === config()"
                (change)="config.set(item)"
              />
              {{ item.label }}
            </label>
          }
        </fieldset>
        <fieldset class="zw-views">
          <legend>Config view</legend>
          @for (item of views; track item.id) {
            <label>
              <input
                type="radio"
                name="zw-view"
                [value]="item.id"
                [checked]="item.id === view()"
                (change)="view.set(item.id)"
              />
              {{ item.label }}
            </label>
          }
        </fieldset>
        <button [appCopy]="configWithZephyr()" label="Copy Config"></button>
      </div>

      <div class="zw-diff" [attr.data-view]="view()">
        @if (view() !== 'after') {
          <app-config-pane [config]="config()" side="before" />
        }
        @if (view() !== 'before') {
          <app-config-pane [config]="config()" side="after" />
        }
      </div>

      <ol class="zw-steps">
        @for (step of config().steps; track step.title) {
          <li>
            <i>{{ $index + 1 }}</i>
            <b>{{ step.title }}</b>
            <code>{{ step.detail }}</code>
          </li>
        }
      </ol>
    </div>
  `,
})
export class ConfigInspector {
  protected readonly views = CONFIG_VIEWS;
  protected readonly configs = bundlerConfigs({
    import: "import angular from '@analogjs/vite-plugin-angular'",
    call: 'angular()',
  });

  protected readonly config = signal(this.configs[0]);
  protected readonly view = signal<ConfigView>('split');
  protected readonly configWithZephyr = computed(() =>
    this.config()
      .lines.filter((line) => !line.startsWith('-'))
      .map((line) => line.slice(1))
      .join('\n'),
  );
}
