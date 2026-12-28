import { Suspense, type ReactNode } from 'react';
import type { Region, Version } from './shared/contracts';

const bundlers = {
  host: 'Vite',
  catalog: 'Rspack',
  product: 'Rspack',
  account: 'Vite',
  checkout: 'Webpack',
};
type Props = {
  name: Region;
  version: Version;
  children: ReactNode;
  id?: string;
  className?: string;
};

export function Tag({ name, version }: { name: Region | 'host'; version: Version }) {
  return (
    <span className="tag">
      {name} · {bundlers[name]} · ds@{version === 'v1' ? '1.4' : '2.0'}
    </span>
  );
}

export function Remote({ name, version, id, className = '', children }: Props) {
  return (
    <section id={id} data-region={name} data-ds={version} className={'remote ' + className}>
      <Tag name={name} version={version} />
      <Suspense fallback={<p role="status">Loading {name}…</p>}>{children}</Suspense>
    </section>
  );
}
