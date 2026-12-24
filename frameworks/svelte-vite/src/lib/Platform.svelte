<script lang="ts">
  import { CAPABILITIES, NEXT_STEPS } from '../starter-page/content';
  import ExternalLink from './ExternalLink.svelte';
  import Icon from './Icon.svelte';
  import SectionHeading from './SectionHeading.svelte';
</script>

<section class="zw-section">
  <SectionHeading
    eyebrow="Platform discovery"
    title="One plugin today. The whole platform when you need it."
    text="This starter uses one capability. These are the next four."
  />
  <div class="zw-grid">
    {#each CAPABILITIES as { icon, title, text, note, tags } (title)}
      <article class="zw-card">
        <span class="zw-tile"><Icon name={icon} size={20} /></span>
        <h3>{title}</h3>
        <p>{text}</p>
        <div class="zw-foot">
          {#if note}<code>{note}</code>{/if}
          {#each tags as tag (tag)}<span>{tag}</span>{/each}
        </div>
      </article>
    {/each}
  </div>
  <div class="zw-next">
    <div>
      <p class="zw-eyebrow">Next step</p>
      <h2>Ready to compose more than one app?</h2>
      <p>Move from a standalone starter to a federated storefront. Zephyr deploys every remote.</p>
    </div>
    {#each NEXT_STEPS as { icon, title, path, detail, href } (href)}
      <ExternalLink {href}>
        <span class="zw-tile"><Icon name={icon} size={18} /></span>
        <Icon name="arrow" />
        <b>{title}</b>
        <code>{path}</code>
        <small>{detail}</small>
      </ExternalLink>
    {/each}
  </div>
</section>
