<script lang="ts">
  import type { HTMLAnchorAttributes } from 'svelte/elements';

  let { children, ...attributes }: HTMLAnchorAttributes = $props();
</script>

<a target="_blank" rel="noreferrer" {...attributes}>{@render children?.()}</a>
