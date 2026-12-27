'use client';

import { Printer } from 'lucide-react';

/** "Print or save as PDF": the browser's own print dialog, with the site's print styles (menus and footer left off). */
export default function PrintButton({ label = 'Print or save as PDF', className = '' }: { label?: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      data-no-print
      className={`inline-flex min-h-10 items-center gap-2 rounded-full border border-sand-line bg-white px-4 py-2 text-sm font-bold text-ink transition hover:border-sun hover:text-sun ${className}`}
    >
      <Printer aria-hidden className="h-4 w-4" /> {label}
    </button>
  );
}
