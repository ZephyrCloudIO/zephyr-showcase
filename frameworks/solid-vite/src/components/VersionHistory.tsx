import { createSignal, For, Show } from 'solid-js';
import { SAMPLE_VERSIONS } from '../starter-page/content';
import { Icon } from './Icon';

export function VersionHistory() {
  const [live, setLive] = createSignal(SAMPLE_VERSIONS[0].version);

  return (
    <div class="zw-card zw-versions">
      <div class="zw-card-head">
        <Icon name="history" size={18} />
        <h3>Version History</h3>
        <span class="zw-badge">Sample data</span>
      </div>
      <fieldset>
        <legend>Live version in this sample</legend>
        <For each={SAMPLE_VERSIONS}>
          {(item, index) => (
            <label class="zw-version">
              <input
                type="radio"
                name="zw-version"
                value={item.version}
                checked={item.version === live()}
                onChange={() => setLive(item.version)}
              />
              <span>
                <b>{item.version}</b>
                <code>{item.source}</code>
              </span>
              <Show
                when={item.version === live()}
                fallback={
                  <span class="zw-roll">
                    <Icon name="undo" size={14} />
                    {index() === 0 ? 'Restore' : 'Roll back'}
                  </span>
                }
              >
                <span class="zw-live">
                  <Icon name="check" />
                  Live
                </span>
              </Show>
            </label>
          )}
        </For>
      </fieldset>
      <p class="zw-note">
        <b>No rebuild</b>
        One click points the edge at an existing immutable version. Zephyr does not redeploy the
        files.
      </p>
    </div>
  );
}
