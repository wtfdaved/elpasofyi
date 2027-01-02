'use client';

import { useEffect, useState } from 'react';
import { Smartphone } from 'lucide-react';

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/**
 * "Add elpaso.fyi to your home screen." Shows a button only where the browser
 * offers an install (Chrome, Edge, Samsung Internet), and a one-line how-to on
 * an iPhone or iPad, where Safari has no button for it. Hidden once installed.
 */
export default function InstallApp({ tone = 'light', className = '' }: { tone?: 'light' | 'dark'; className?: string }) {
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setDone(true);
      return;
    }
    const ua = navigator.userAgent;
    setIos(/iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as PromptEvent);
    };
    const onInstalled = () => setDone(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (done || (!prompt && !ios)) return null;
  const dark = tone === 'dark';

  return (
    <div className={`flex ${prompt ? 'flex-wrap' : ''} items-center gap-3 text-sm ${dark ? 'text-white/80' : 'text-ink-soft'} ${className}`} data-no-print>
      <Smartphone aria-hidden className={`h-5 w-5 shrink-0 ${dark ? 'text-gold' : 'text-teal'}`} />
      {prompt ? (
        <>
          <span>Keep elpaso.fyi one tap away.</span>
          <button
            type="button"
            onClick={async () => {
              await prompt.prompt();
              const { outcome } = await prompt.userChoice;
              setPrompt(null);
              if (outcome === 'accepted') setDone(true);
            }}
            className={`rounded-full px-4 py-2 font-bold ${dark ? 'bg-white text-ink hover:bg-teal-soft' : 'bg-teal text-white hover:bg-teal-deep'}`}
          >
            Add to home screen
          </button>
        </>
      ) : (
        <span>
          Keep elpaso.fyi one tap away: in Safari, tap <strong className={dark ? 'text-white' : 'text-ink'}>Share</strong>, then{' '}
          <strong className={dark ? 'text-white' : 'text-ink'}>Add to Home Screen</strong>.
        </span>
      )}
    </div>
  );
}
