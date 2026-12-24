import { createEffect, createSignal, on, onCleanup } from 'solid-js';
import { Icon } from './Icon';

/** Copies `value` to the clipboard and shows the result for two seconds. */
export function CopyButton(props: { value: string; label?: string }) {
  const [result, setResult] = createSignal<'Copied' | 'Copy failed'>();

  createEffect(() => {
    if (!result()) return;
    const timer = setTimeout(() => setResult(), 2000);
    onCleanup(() => clearTimeout(timer));
  });

  // The result belongs to the old value, so a new value removes it.
  createEffect(
    on(
      () => props.value,
      () => setResult(),
      { defer: true }
    )
  );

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
