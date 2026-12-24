import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import type { Region, Version } from '../../shared/contracts';
import { REMOTE_LIMIT_MS } from './limit';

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

function Unavailable({ name }: { name: Region }) {
  return (
    <div className="none" role="alert">
      The {name} remote is unavailable.{' '}
      <button onClick={() => window.location.reload()}>Reload page</button>
    </div>
  );
}

// If the remote answers after the limit, it replaces the message.
function Loading({ name }: { name: Region }) {
  const [late, setLate] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), REMOTE_LIMIT_MS);
    return () => clearTimeout(timer);
  }, []);
  return late ? <Unavailable name={name} /> : <p role="status">Loading {name}…</p>;
}

class Boundary extends Component<Pick<Props, 'name' | 'children'>> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return <Unavailable name={this.props.name} />;
    return this.props.children;
  }
}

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
      <Boundary name={name}>
        <Suspense fallback={<Loading name={name} />}>{children}</Suspense>
      </Boundary>
    </section>
  );
}
