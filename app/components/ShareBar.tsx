'use client';

import { useEffect, useState } from 'react';
import { Check, Link2, Mail, Share2 } from 'lucide-react';
import { SITE } from '../content/site';

/**
 * Share a page: the phone's own share sheet where it has one, a copy-link
 * button, and plain links to Facebook, X, WhatsApp and email. Nothing loads
 * from those sites until someone taps, so no trackers ride along.
 */
export default function ShareBar({
  path,
  title,
  text,
  label = 'Share',
  className = '',
}: {
  path: string;
  title: string;
  /** A fuller line for the share message, such as "I voted for…". Falls back to the title. */
  text?: string;
  label?: string;
  className?: string;
}) {
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = `${SITE.url}${path}`;

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link', url);
    }
  };

  const native = async () => {
    try {
      await navigator.share({ title, text: text ?? title, url });
    } catch {
      /* closed the sheet */
    }
  };

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text ?? title);
  const btn =
    'inline-flex h-9 items-center gap-1.5 rounded-full border border-sand-line bg-white px-3 text-xs font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="mr-1 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-faint">{label}</span>
      {canShare && (
        <button type="button" onClick={native} className={btn}>
          <Share2 className="h-3.5 w-3.5" aria-hidden /> Share
        </button>
      )}
      <button type="button" onClick={copy} className={btn} aria-live="polite">
        {copied ? <Check className="h-3.5 w-3.5 text-teal" aria-hidden /> : <Link2 className="h-3.5 w-3.5" aria-hidden />}
        {copied ? 'Copied' : 'Copy link'}
      </button>
      <a className={btn} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">
        Facebook
      </a>
      <a className={btn} href={`https://x.com/intent/post?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer">
        X
      </a>
      <a className={btn} href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer">
        WhatsApp
      </a>
      <a className={btn} href={`mailto:?subject=${t}&body=${u}`}>
        <Mail className="h-3.5 w-3.5" aria-hidden /> Email
      </a>
    </div>
  );
}
