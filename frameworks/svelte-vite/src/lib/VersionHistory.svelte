<script lang="ts">
  import { SAMPLE_VERSIONS } from '../starter-page/content';
  import Icon from './Icon.svelte';

  let live = $state(SAMPLE_VERSIONS[0].version);
</script>

<div class="zw-card zw-versions">
  <div class="zw-card-head">
    <Icon name="history" size={18} />
    <h3>Version History</h3>
    <span class="zw-badge">Sample data</span>
  </div>
  <fieldset>
    <legend>Live version in this sample</legend>
    {#each SAMPLE_VERSIONS as { version, source }, index (version)}
      <label class="zw-version">
        <input type="radio" name="zw-version" value={version} bind:group={live} />
        <span>
          <b>{version}</b>
          <code>{source}</code>
        </span>
        {#if version === live}
          <span class="zw-live"><Icon name="check" />Live</span>
        {:else}
          <span class="zw-roll">
            <Icon name="undo" size={14} />{index === 0 ? 'Restore' : 'Roll back'}
          </span>
        {/if}
      </label>
    {/each}
  </fieldset>
  <p class="zw-note">
    <b>No rebuild</b>
    One click points the edge at an existing immutable version. Zephyr does not redeploy the files.
  </p>
</div>
