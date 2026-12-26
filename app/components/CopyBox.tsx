'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** A read-only box of text with a Copy button, for embed code and captions. */
export default function CopyBox({ label, text, rows = 3 }: { label: string; text: string; rows?: number }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this', text);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-ink-faint">{label}</p>
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand-line bg-white px-3 text-xs font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          {copied ? <Check aria-hidden className="h-3.5 w-3.5 text-sage" /> : <Copy aria-hidden className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <textarea
        readOnly
        value={text}
        rows={rows}
        aria-label={label}
        onFocus={(e) => e.currentTarget.select()}
        className="mt-2 w-full resize-none rounded-xl border border-sand-line bg-sand px-3 py-2 font-mono text-xs leading-relaxed text-ink-soft"
      />
    </div>
  );
}
