<!-- Copies `value` to the clipboard and shows the result for two seconds. -->
<script lang="ts">
  import Icon from './Icon.svelte';

  let { value, label = 'Copy' }: { value: string; label?: string } = $props();
  let result = $state<'Copied' | 'Copy failed'>();

  $effect(() => {
    if (!result) return;
    const timer = setTimeout(() => (result = undefined), 2000);
    return () => clearTimeout(timer);
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      result = 'Copied';
    } catch {
      result = 'Copy failed';
    }
  }
</script>

<button type="button" class="zw-button" onclick={copy}>
  <Icon name="copy" />
  <span aria-live="polite">{result ?? label}</span>
</button>
