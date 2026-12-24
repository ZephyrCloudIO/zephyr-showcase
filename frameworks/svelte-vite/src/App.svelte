<script lang="ts">
  import ConfigInspector from './lib/ConfigInspector.svelte';
  import DeployPipeline from './lib/DeployPipeline.svelte';
  import Hero from './lib/Hero.svelte';
  import Platform from './lib/Platform.svelte';
  import SiteFooter from './lib/SiteFooter.svelte';
  import SiteHeader from './lib/SiteHeader.svelte';

  const slug = 'frameworks/svelte-vite';
</script>

<div class="zw">
  <SiteHeader />
  <Hero {slug} />
  <ConfigInspector />
  <DeployPipeline />
  <Platform />
  <SiteFooter {slug} />
</div>
