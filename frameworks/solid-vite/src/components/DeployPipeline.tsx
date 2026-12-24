import { createSignal, For } from 'solid-js';
import { DEPLOY_STAGES } from '../starter-page/content';
import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';
import { VersionHistory } from './VersionHistory';

export function DeployPipeline() {
  const [selected, setSelected] = createSignal(2);
  const stage = () => DEPLOY_STAGES[selected()];

  return (
    <section class="zw-section">
      <SectionHeading
        eyebrow="5-stage deploy pipeline"
        title="From pnpm build to a promoted edge version"
        text="Select a stage to inspect it. Then roll back to a previous version and watch the edge switch with no rebuild."
      />
      <div class="zw-card zw-stages-card">
        <div class="zw-card-head">
          <h3>Deploy pipeline</h3>
          <span class="zw-badge">How each build works</span>
        </div>
        <fieldset class="zw-stages">
          <legend>Pipeline stage</legend>
          <For each={DEPLOY_STAGES}>
            {(item, index) => (
              <label>
                <input
                  type="radio"
                  name="zw-stage"
                  value={index()}
                  checked={index() === selected()}
                  onChange={() => setSelected(index())}
                />
                <span class="zw-stage-icon">
                  <Icon name={item.icon} size={20} />
                </span>
                <b>
                  {index() + 1}. {item.name}
                </b>
                <code>{item.note}</code>
              </label>
            )}
          </For>
        </fieldset>
      </div>
      <div class="zw-explorer">
        <div class="zw-card zw-detail">
          <div class="zw-card-head">
            <i>{selected() + 1}</i>
            <h3>{stage().name}</h3>
            <code>
              stage {selected() + 1} of {DEPLOY_STAGES.length}
            </code>
          </div>
          <p>{stage().text}</p>
          <dl>
            <For each={stage().facts}>
              {(fact) => (
                <div>
                  <dt>{fact.term}</dt>
                  <dd>{fact.value}</dd>
                </div>
              )}
            </For>
          </dl>
        </div>
        <VersionHistory />
      </div>
    </section>
  );
}
