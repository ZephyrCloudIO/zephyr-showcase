<script lang="ts">
  import { DEPLOY_STAGES } from '../starter-page/content';
  import Icon from './Icon.svelte';
  import SectionHeading from './SectionHeading.svelte';
  import VersionHistory from './VersionHistory.svelte';

  let selected = $state(2);
  const stage = $derived(DEPLOY_STAGES[selected]);
</script>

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
      {#each DEPLOY_STAGES as { icon, name, note }, index (name)}
        <label>
          <input type="radio" name="zw-stage" value={index} bind:group={selected} />
          <span class="zw-stage-icon"><Icon name={icon} size={20} /></span>
          <b>{index + 1}. {name}</b>
          <code>{note}</code>
        </label>
      {/each}
    </fieldset>
  </div>
  <div class="zw-explorer">
    <div class="zw-card zw-detail">
      <div class="zw-card-head">
        <i>{selected + 1}</i>
        <h3>{stage.name}</h3>
        <code>stage {selected + 1} of {DEPLOY_STAGES.length}</code>
      </div>
      <p>{stage.text}</p>
      <dl>
        {#each stage.facts as { term, value } (term)}
          <div>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        {/each}
      </dl>
    </div>
    <VersionHistory />
  </div>
</section>
