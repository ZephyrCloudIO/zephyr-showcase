import { createSignal, For, Show } from 'solid-js';
import {
  bundlerConfigs,
  CONFIG_VIEWS,
  type BundlerConfig,
  type ConfigView,
} from '../starter-page/content';
import { CopyButton } from './CopyButton';
import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';

const CONFIGS = bundlerConfigs({
  import: "import solid from '@solidjs/vite-plugin'",
  call: 'solid()',
});

export function ConfigInspector() {
  const [config, setConfig] = createSignal(CONFIGS[0]);
  const [view, setView] = createSignal<ConfigView>('split');
  const configWithZephyr = () =>
    config()
      .lines.filter((line) => !line.startsWith('-'))
      .map((line) => line.slice(1))
      .join('\n');

  return (
    <section class="zw-section">
      <SectionHeading
        eyebrow="Integration inspector"
        title="3 Lines to Edge"
        text="Pick your bundler and compare the config before and after Zephyr. For most bundlers, the change is one install, one import and one function call."
      />
      <div class="zw-card zw-inspector">
        <div class="zw-toolbar">
          <fieldset class="zw-tabs">
            <legend>Bundler</legend>
            <For each={CONFIGS}>
              {(item) => (
                <label>
                  <input
                    type="radio"
                    name="zw-bundler"
                    value={item.id}
                    checked={item === config()}
                    onChange={() => setConfig(item)}
                  />
                  {item.label}
                </label>
              )}
            </For>
          </fieldset>
          <fieldset class="zw-views">
            <legend>Config view</legend>
            <For each={CONFIG_VIEWS}>
              {(item) => (
                <label>
                  <input
                    type="radio"
                    name="zw-view"
                    value={item.id}
                    checked={item.id === view()}
                    onChange={() => setView(item.id)}
                  />
                  {item.label}
                </label>
              )}
            </For>
          </fieldset>
          <CopyButton value={configWithZephyr()} label="Copy Config" />
        </div>
        <div class="zw-diff" data-view={view()}>
          <Show when={view() !== 'after'}>
            <ConfigPane config={config()} side="before" />
          </Show>
          <Show when={view() !== 'before'}>
            <ConfigPane config={config()} side="after" />
          </Show>
        </div>
        <ol class="zw-steps">
          <For each={config().steps} keyed={false}>
            {(step, index) => (
              <li>
                <i>{index + 1}</i>
                <b>{step().title}</b>
                <code>{step().detail}</code>
              </li>
            )}
          </For>
        </ol>
      </div>
    </section>
  );
}

function ConfigPane(props: { config: BundlerConfig; side: 'before' | 'after' }) {
  const isBefore = () => props.side === 'before';
  const lines = () => props.config.lines.filter((line) => !line.startsWith(isBefore() ? '+' : '-'));
  const added = () => props.config.lines.filter((line) => line.startsWith('+')).length;

  return (
    <div class={`zw-pane zw-pane-${props.side}`}>
      <div class="zw-pane-head">
        <Icon name="file" size={14} />
        <code>{props.config.file}</code>
        <Show
          when={isBefore()}
          fallback={<span class="zw-badge zw-green">With Zephyr · +{added()} lines</span>}
        >
          <span class="zw-badge">Before</span>
        </Show>
      </div>
      <div
        class="zw-code"
        tabindex="0"
        role="region"
        aria-label={`${props.config.file}, ${isBefore() ? 'before' : 'with Zephyr'}`}
      >
        <For each={lines()} keyed={false}>
          {(line, index) => {
            const changed = () => !line().startsWith(' ');
            return (
              <span class={['zw-line', { [`zw-${props.side}`]: changed() }]}>
                <i>{index + 1}</i>
                <b>{changed() && (isBefore() ? '−' : '+')}</b>
                <code>{line().slice(1) || ' '}</code>
              </span>
            );
          }}
        </For>
      </div>
    </div>
  );
}
