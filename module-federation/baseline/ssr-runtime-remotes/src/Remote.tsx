import { type ReactNode } from 'react';
import type { Kit, Region, Version } from './shared/contracts';

type Props = {
  name: Region;
  ui: Kit;
  children: ReactNode;
  id?: string;
  className?: string;
};

export function Tag({ name, version }: { name: Region | 'host'; version: Version }) {
  return (
    <span className="tag">
      {name} · {name === 'host' ? 'Vite' : 'Rsbuild'} · ds@{version === 'v1' ? '1.4' : '2.0'}
    </span>
  );
}

export function Remote({ name, ui, id, className = '', children }: Props) {
  return (
    <section
      id={id}
      data-region={name}
      data-ds={ui.version}
      style={ui.tokens}
      className={'remote ' + className}
    >
      <Tag name={name} version={ui.version} />
      {children}
    </section>
  );
}
