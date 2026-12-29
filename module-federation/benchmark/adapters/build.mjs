import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
// These options apply only to the edge pack. The classic compiler still builds its original entry.
import { remotes } from '../../ssr-runtime-remotes/shared/remotes.ts';
import { ssr } from '../matrix.mjs';

export function edgeOptions(example, host, bundler, appUid) {
  const options = bundler === 'vite' ? { appUid } : {};
  if (example === ssr && host) {
    const containers = Object.values(remotes);
    // The server chooses the product version. The runtime constructs the request IDs at hydration.
    return {
      ...options,
      host: { requests: () => containers.flatMap(r => r.modules.map(id => r.name + '/' + id)) },
      federation: {
        name: 'ssr_runtime_remotes_host',
        remotes: Object.fromEntries(
          containers.map(({ name }) => [name, name + '@/' + name + '/mf-manifest.json'])
        ),
        shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
      },
    };
  }
  if (!['angular-vite', 'angular-rspack'].includes(example)) return options;
  if (!host) {
    if (bundler !== 'vite') return options;
    // The inspector reads import.meta.url. The composed factories have no ES module URL.
    return {
      ...options,
      shims: [
        {
          id: 'angular-entry.js',
          match: '../../shared/entry',
          contents: "export const entry=new URL(location.href).origin+'/remoteEntry.js';",
        },
      ],
    };
  }
  // The edge pack contains partial Angular declarations. Include the compiler in measured bytes.
  return {
    ...options,
    shims: [
      {
        id: 'angular-production.js',
        match: 'angular-production',
        contents:
          'import "@angular/compiler";import {enableProdMode} from "@angular/core";enableProdMode()',
      },
    ],
    entry: [
      'angular-production',
      ...(bundler === 'rspack' ? ['../shared/store.css'] : []),
      './src/main.ts',
    ],
  };
}

export async function configure(base, args, adapter, factory, bundler, example, host, appUid) {
  const config = await (typeof base === 'function' ? base(...args) : base);
  const create = (await import(adapter))[factory];
  const options = edgeOptions(example, host, bundler, appUid);
  const inputs = process.env.BENCHMARK_RELEASE_INPUTS;
  if (inputs) {
    options.onReleaseInputs = record => {
      mkdirSync(dirname(inputs), { recursive: true, mode: 0o700 });
      writeFileSync(inputs, JSON.stringify(record), { mode: 0o600 });
    };
  }
  const plugin = ['rspack', 'webpack'].includes(bundler) ? new create(options) : create(options);
  return { ...config, plugins: [...(config.plugins ?? []), plugin] };
}
