import { loadRemote } from '@module-federation/runtime';

const REMOTE_LIMIT_MS = 10_000;

/** Rejects if a remote does not answer in time. A stalled connection reports no error. */
export async function withLimit<T>(load: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('The remote did not answer')), REMOTE_LIMIT_MS);
  });
  try {
    return await Promise.race([load, limit]);
  } finally {
    clearTimeout(timer);
  }
}

// Rspack caches a rejected import. Ask the federation runtime again on a router retry.
export function retryable<T>(id: string, first: () => Promise<T>) {
  let failed = false;
  return async () => {
    if (failed) {
      const remote = await withLimit(loadRemote<T>(id));
      if (!remote) throw new Error(`Cannot load ${id}`);
      return remote;
    }
    try {
      return await withLimit(first());
    } catch (error) {
      failed = true;
      throw error;
    }
  };
}
