import { loaders } from './loaders';

export async function loadRemote<T>(id: string): Promise<T> {
  const load = loaders[id];
  if (!load) throw new Error('Unknown local feature ' + id);
  return (await load()) as T;
}
