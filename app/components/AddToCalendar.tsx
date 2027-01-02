import { CalendarPlus } from 'lucide-react';
import type { CalendarEvent } from '../content/events';
import { googleCalendarUrl } from '../lib/calendar';

/** Two small links: download an .ics file (Apple, Outlook) or add it to Google Calendar. */
export default function AddToCalendar({ event, dark = false }: { event: CalendarEvent; dark?: boolean }) {
  const google = googleCalendarUrl(event);
  if (!google) return null;
  const link = dark ? 'text-white/80 hover:text-white' : 'text-teal hover:text-teal-deep';
  return (
    <p className={`mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold ${link}`}>
      <CalendarPlus className="h-3.5 w-3.5" aria-hidden />
      <span className={dark ? 'text-white/75' : 'text-ink-faint'}>Add to calendar:</span>
      <a href={`/events/calendar/${event.slug}`} download={`${event.slug}.ics`} className="underline underline-offset-2">
        Apple / Outlook
      </a>
      <a href={google} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        Google
      </a>
    </p>
  );
}
