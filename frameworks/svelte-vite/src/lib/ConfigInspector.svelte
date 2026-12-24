<script lang="ts">
  import { bundlerConfigs, CONFIG_VIEWS, type ConfigView } from '../starter-page/content';
  import ConfigPane from './ConfigPane.svelte';
  import CopyButton from './CopyButton.svelte';
  import SectionHeading from './SectionHeading.svelte';

  const CONFIGS = bundlerConfigs({
    import: "import { svelte } from '@sveltejs/vite-plugin-svelte'",
    call: 'svelte()',
  });

  let config = $state.raw(CONFIGS[0]);
  let view = $state<ConfigView>('split');
  const configWithZephyr = $derived(
    config.lines
      .filter((line) => !line.startsWith('-'))
      .map((line) => line.slice(1))
      .join('\n')
  );
</script>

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
        {#each CONFIGS as item (item.id)}
          <label>
            <input type="radio" name="zw-bundler" value={item} bind:group={config} />
            {item.label}
          </label>
        {/each}
      </fieldset>
      <fieldset class="zw-views">
        <legend>Config view</legend>
        {#each CONFIG_VIEWS as { id, label } (id)}
          <label>
            <input type="radio" name="zw-view" value={id} bind:group={view} />
            {label}
          </label>
        {/each}
      </fieldset>
      <!-- A new config gets a new button, so the old copy result goes away. -->
      {#key config}
        <CopyButton value={configWithZephyr} label="Copy Config" />
      {/key}
    </div>
    <div class="zw-diff" data-view={view}>
      {#if view !== 'after'}<ConfigPane {config} side="before" />{/if}
      {#if view !== 'before'}<ConfigPane {config} side="after" />{/if}
    </div>
    <ol class="zw-steps">
      {#each config.steps as { title, detail }, index (title)}
        <li><i>{index + 1}</i><b>{title}</b><code>{detail}</code></li>
      {/each}
    </ol>
  </div>
</section>
