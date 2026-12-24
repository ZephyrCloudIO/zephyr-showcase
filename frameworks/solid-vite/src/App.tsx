import { ConfigInspector } from './components/ConfigInspector';
import { DeployPipeline } from './components/DeployPipeline';
import { Hero } from './components/Hero';
import { Platform } from './components/Platform';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';

const SLUG = 'frameworks/solid-vite';

export default function App() {
  return (
    <div class="zw">
      <SiteHeader />
      <Hero slug={SLUG} />
      <ConfigInspector />
      <DeployPipeline />
      <Platform />
      <SiteFooter slug={SLUG} />
    </div>
  );
}
