import type { Modules } from './federation';
import type { RenderInfo } from './render-info';
import { names, remotes, type RemoteName } from './shared/remotes';
import { loaders } from './loaders';

export function createStoreRuntime() {
  return loaders;
}

export async function loadContainer<K extends RemoteName>(
  runtime: typeof loaders, key: K, _origin: string
): Promise<Modules[K]> {
  const { name, modules } = remotes[key];
  const results = await Promise.all(modules.map(async id => {
    const exposed = await runtime[name + '/' + id]() as { default: unknown };
    if (!exposed.default) throw new Error('Missing local export ' + id);
    return [id, exposed.default];
  }));
  return Object.fromEntries(results) as Modules[K];
}

export function describeConfig(info: RenderInfo, browserDemo: boolean) {
  return {
    host: { bundler: 'Vite', origin: info.hostOrigin, browserDemo },
    modules: Object.fromEntries(names.map(key => [key, {
      delivery: 'local', exports: remotes[key].modules, loaded: !info.unavailable.includes(key),
    }])),
  };
}
