<script lang="ts">
  import { FOOTER_COLUMNS, LINKS } from '../starter-page/content';
  import Brand from './Brand.svelte';
  import ExternalLink from './ExternalLink.svelte';

  let { slug }: { slug: string } = $props();
</script>

<footer class="zw-footer">
  <div class="zw-footer-top">
    <div>
      <Brand />
      <p>The fastest way from a build to the edge. It works with the bundler you use today.</p>
    </div>
    {#each FOOTER_COLUMNS as { title, links } (title)}
      <div>
        <h2>{title}</h2>
        {#each links as { label, href } (href)}
          <ExternalLink {href}>{label}</ExternalLink>
        {/each}
      </div>
    {/each}
  </div>
  <div class="zw-footer-end">
    <span>© {new Date().getFullYear()} Zephyr Cloud, Inc.</span>
    <code>{slug}</code>
    <ExternalLink href={LINKS.status} class="zw-badge">System status</ExternalLink>
  </div>
</footer>
