import { localModules } from './local-modules';

export function getInstance() {
  const remotes = Object.entries(localModules).map(([id, entry]) => ({
    name: id.split('/')[0], entry: entry.slice(0, entry.lastIndexOf('/')),
  }));
  return { options: { remotes } };
}
