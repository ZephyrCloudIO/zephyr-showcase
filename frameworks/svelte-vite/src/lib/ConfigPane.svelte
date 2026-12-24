<script lang="ts">
  import type { BundlerConfig } from '../starter-page/content';
  import Icon from './Icon.svelte';

  let { config, side }: { config: BundlerConfig; side: 'before' | 'after' } = $props();

  const isBefore = $derived(side === 'before');
  const lines = $derived(
    config.lines
      .filter((line) => !line.startsWith(isBefore ? '+' : '-'))
      .map((line) => ({ changed: !line.startsWith(' '), code: line.slice(1) || ' ' }))
  );
  const added = $derived(config.lines.filter((line) => line.startsWith('+')).length);
</script>

<div class="zw-pane zw-pane-{side}">
  <div class="zw-pane-head">
    <Icon name="file" size={14} />
    <code>{config.file}</code>
    {#if isBefore}
      <span class="zw-badge">Before</span>
    {:else}
      <span class="zw-badge zw-green">With Zephyr · +{added} lines</span>
    {/if}
  </div>
  <!-- The code can scroll sideways, so the keyboard must reach it. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="zw-code"
    tabindex="0"
    role="region"
    aria-label="{config.file}, {isBefore ? 'before' : 'with Zephyr'}"
  >
    {#each lines as { changed, code }, index}
      <span class={['zw-line', changed && `zw-${side}`]}>
        <i>{index + 1}</i>
        <b>{changed ? (isBefore ? '−' : '+') : ''}</b>
        <code>{code}</code>
      </span>
    {/each}
  </div>
</div>
