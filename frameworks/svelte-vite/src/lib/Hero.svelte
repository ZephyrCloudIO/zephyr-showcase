<script lang="ts">
  import { degitCommand, LINKS } from '../starter-page/content';
  import svelteLogo from '../starter-page/logos/svelte.svg';
  import typescriptLogo from '../starter-page/logos/typescript.svg';
  import viteLogo from '../starter-page/logos/vite.svg';
  import zephyrLogo from '../starter-page/logos/zephyr.svg';
  import CopyButton from './CopyButton.svelte';
  import ExternalLink from './ExternalLink.svelte';

  const SVELTE = { name: 'Svelte', href: 'https://svelte.dev', logo: svelteLogo };
  const VITE = { name: 'Vite', href: 'https://vite.dev', logo: viteLogo };
  const TYPESCRIPT = { name: 'TypeScript', logo: typescriptLogo };
  const ZEPHYR = { name: 'Zephyr Cloud', href: LINKS.site, logo: zephyrLogo };

  let { slug }: { slug: string } = $props();
  const command = $derived(degitCommand(slug));
</script>

<section class="zw-hero">
  <div class="zw-lockup">
    {#each [SVELTE, VITE, ZEPHYR] as { name, href, logo }, index (name)}
      {#if index > 0}<i aria-hidden="true">+</i>{/if}
      <ExternalLink {href}>
        <span class="zw-logo"><img src={logo} alt="" /></span>
        <span class="zw-sr">{name}</span>
      </ExternalLink>
    {/each}
  </div>
  <p class="zw-slug"><code>{slug}</code> · Standalone starter</p>
  <h1>Ship Svelte + Vite to the Edge in Seconds</h1>
  <p class="zw-tagline">
    Add one plugin. Every build becomes an immutable, versioned edge deployment with instant
    rollback. You keep your Vite config and your pipeline.
  </p>
  <ul class="zw-pills">
    {#each [SVELTE, VITE, TYPESCRIPT, ZEPHYR] as { name, logo } (name)}
      <li><span class="zw-logo"><img src={logo} alt="" /></span>{name}</li>
    {/each}
  </ul>
  <div class="zw-cli">
    <code><b>$</b> {command}</code>
    <CopyButton value={command} />
  </div>
  <p class="zw-hint">
    Then run <code>pnpm install && pnpm build</code> and open the live Zephyr URL from your
    terminal.
  </p>
</section>
