<script lang="ts">
  let { eyebrow, title, text }: { eyebrow: string; title: string; text: string } = $props();
</script>

<div class="zw-head">
  <p class="zw-eyebrow">{eyebrow}</p>
  <h2>{title}</h2>
  <p>{text}</p>
</div>
