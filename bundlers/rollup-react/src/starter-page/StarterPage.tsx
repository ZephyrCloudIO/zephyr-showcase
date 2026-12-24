import { ConfigInspector } from './ConfigInspector';
import { bundlerConfigs, type BundlerConfig, type BundlerId } from './content';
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
  /** The bundler of this starter, or a config for a tool that has no shared tab. It opens first. */
  bundler: BundlerId | BundlerConfig;
  /** One or two items for the row of logos. The page adds Zephyr last. */
  stack: StackItem[];
  /** Set to false when the framework draws its own navigation bar. */
  header?: boolean;
}

const CONFIGS = bundlerConfigs({
  import: "import react from '@vitejs/plugin-react'",
  call: 'react()',
});

export function StarterPage({
  title,
  slug,
  bundler,
  stack,
  header = true,
}: StarterPageProps) {
  const first =
    typeof bundler === 'string' ? CONFIGS.find(({ id }) => id === bundler)! : bundler;
  const configs = [first, ...CONFIGS.filter((config) => config !== first)];

  return (
    <div className="zw">
      {header && <SiteHeader />}
      <Hero title={title} slug={slug} tool={first.label} stack={stack} />
      <ConfigInspector configs={configs} />
      <DeployPipeline />
      <Platform />
      <SiteFooter slug={slug} />
    </div>
  );
}
