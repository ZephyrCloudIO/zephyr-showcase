import { createEffect, createSignal } from 'solid-js';
import { Icon } from './Icon';

/** Copies `value` to the clipboard and shows the result for two seconds. */
export function CopyButton(props: { value: string; label?: string }) {
  // The result belongs to one value, so a new value removes it.
  const [result, setResult] = createSignal<'Copied' | 'Copy failed' | undefined>(() => {
    void props.value;
    return undefined;
  });

  createEffect(result, (shown) => {
    if (!shown) return;
    const timer = setTimeout(() => setResult(undefined), 2000);
    return () => clearTimeout(timer);
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(props.value);
      setResult('Copied');
    } catch {
      setResult('Copy failed');
    }
  }

  return (
    <button type="button" class="zw-button" onClick={copy}>
      <Icon name="copy" />
      <span aria-live="polite">{result() ?? props.label ?? 'Copy'}</span>
    </button>
  );
}
