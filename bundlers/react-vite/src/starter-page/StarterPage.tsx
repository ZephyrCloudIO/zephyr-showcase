import { ConfigInspector } from './ConfigInspector';
import { bundlerConfigs, type BundlerId } from './content';
import { DeployPipeline } from './DeployPipeline';
import { Hero, type StackItem } from './Hero';
import { Platform } from './Platform';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

interface StarterPageProps {
  /** Stack name in the headline, for example "React + Vite". */
  title: string;
  /** Path of this starter in the zephyr-showcase repository. */
  slug: string;
  /** The bundler of this starter. Its config tab opens first. */
  bundler: BundlerId;
  /** One or two items for the row of logos. The page adds Zephyr last. */
  stack: StackItem[];
}

const CONFIGS = bundlerConfigs({
  import: "import react from '@vitejs/plugin-react'",
  call: 'react()',
});

export function StarterPage({ title, slug, bundler, stack }: StarterPageProps) {
  const configs = [...CONFIGS].sort((a, b) => Number(b.id === bundler) - Number(a.id === bundler));

  return (
    <div className="zw">
      <SiteHeader />
      <Hero title={title} slug={slug} tool={configs[0].label} stack={stack} />
      <ConfigInspector configs={configs} />
      <DeployPipeline />
      <Platform />
      <SiteFooter slug={slug} />
    </div>
  );
}
