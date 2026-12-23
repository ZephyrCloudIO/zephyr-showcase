import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';

setFlagsFromString('--expose_gc');
const gc: () => void = runInNewContext('gc');

/** V8 needs several passes before it frees a module. */
export async function collectGarbage() {
  for (let pass = 0; pass < 6; pass++) {
    gc();
    await new Promise(resolve => setTimeout(resolve, 5));
  }
}
