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

// Retry the original local split point after a rejected chunk request.
export function retryable<T>(_id: string, first: () => Promise<T>) {
  return () => withLimit(first());
}
