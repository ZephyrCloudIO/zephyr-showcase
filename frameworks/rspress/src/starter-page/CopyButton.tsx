import { useEffect, useState } from 'react';
import { Icon } from './Icon';

const MESSAGES = { copied: 'Copied', failed: 'Copy failed' };

export function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const [result, setResult] = useState<keyof typeof MESSAGES | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 2000);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setResult('copied');
    } catch {
      setResult('failed');
    }
  }

  return (
    <button type="button" className="zw-button" onClick={copy}>
      <Icon name="copy" />
      <span aria-live="polite">{result ? MESSAGES[result] : label}</span>
    </button>
  );
}
