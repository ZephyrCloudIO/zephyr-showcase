import { For, Show } from 'solid-js';
import { CAPABILITIES, NEXT_STEPS } from '../starter-page/content';
import { ExternalLink } from './ExternalLink';
import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';

export function Platform() {
  return (
    <section class="zw-section">
      <SectionHeading
        eyebrow="Platform discovery"
        title="One plugin today. The whole platform when you need it."
        text="This starter uses one capability. These are the next four."
      />
      <div class="zw-grid">
        <For each={CAPABILITIES}>
          {(item) => (
            <article class="zw-card">
              <span class="zw-tile">
                <Icon name={item.icon} size={20} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <div class="zw-foot">
                <Show when={item.note}>
                  <code>{item.note}</code>
                </Show>
                <For each={item.tags}>{(tag) => <span>{tag}</span>}</For>
              </div>
            </article>
          )}
        </For>
      </div>
      <div class="zw-next">
        <div>
          <p class="zw-eyebrow">Next step</p>
          <h2>Ready to compose more than one app?</h2>
          <p>
            Move from a standalone starter to a federated storefront. Zephyr deploys every remote.
          </p>
        </div>
        <For each={NEXT_STEPS}>
          {(item) => (
            <ExternalLink href={item.href}>
              <span class="zw-tile">
                <Icon name={item.icon} size={18} />
              </span>
              <Icon name="arrow" />
              <b>{item.title}</b>
              <code>{item.path}</code>
              <small>{item.detail}</small>
            </ExternalLink>
          )}
        </For>
      </div>
    </section>
  );
}
