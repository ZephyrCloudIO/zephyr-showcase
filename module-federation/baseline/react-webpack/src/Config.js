import { getInstance } from './delivery';
import { host, remotes, shared } from './delivery';

export function Config() {
  const loaded = getInstance()?.options.remotes ?? [];
  function script(name, filename) {
    const remote = loaded.find(remote => remote.name === name);
    if (!remote || !('entry' in remote)) return 'Unavailable';
    const { entry } = remote;
    // Zephyr can resolve the manifest. The entry script sits beside it.
    return entry.endsWith('/mf-manifest.json') ? new URL(filename, entry).href : entry;
  }
  const config = {
    bundler: 'Webpack 5',
    host: { name: host, url: location.origin },
    remotes: Object.fromEntries(
      remotes.map(({ name, exposes, filename }) => [
        name,
        {
          modules: Object.keys(exposes),
          entry: script(name, filename),
        },
      ]),
    ),
    shared,
  };
  return (
    <>
      <p>
        Webpack host ·{' '}
        Local modules
      </p>
      <pre>{JSON.stringify(config, null, 2)}</pre>
    </>
  );
}
