import type { ReactNode } from 'react';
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
  /** The bundler of this starter, or its own config. It opens first and replaces the shared tab with the same id. */
  bundler: BundlerId | BundlerConfig;
  /** One or two items for the row of logos. The page adds Zephyr last. */
  stack: StackItem[];
  /** Set to false when the framework draws its own navigation bar. */
  header?: boolean;
  /** Replaces the headline that the page makes from the title. */
  headline?: string;
  /** Replaces the text below the headline. */
  tagline?: string;
  /** A section of the starter itself. The page shows it below the hero. */
  children?: ReactNode;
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
  headline = `Ship ${title} to the Edge in Seconds`,
  tagline,
  children,
}: StarterPageProps) {
  const first =
    typeof bundler === 'string' ? CONFIGS.find(({ id }) => id === bundler)! : bundler;
  const configs = [first, ...CONFIGS.filter(({ id }) => id !== first.id)];

  return (
    <div className="zw">
      {header && <SiteHeader />}
      <Hero
        headline={headline}
        tagline={
          tagline ??
          `Add one plugin. Every build becomes an immutable, versioned edge deployment with instant rollback. You keep your ${first.label} config and your pipeline.`
        }
        slug={slug}
        stack={stack}
      />
      {children}
      <ConfigInspector configs={configs} />
      <DeployPipeline />
      <Platform />
      <SiteFooter slug={slug} />
    </div>
  );
}
