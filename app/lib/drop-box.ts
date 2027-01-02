/**
 * What the Weekend Drop read-along box remembers in the browser's own storage,
 * and the rules for when it may show. Nothing here is sent anywhere.
 *
 * The stored value is "joined" after a signup on any form, or "closed:<ISO date>"
 * after the box is closed. A signup always wins: closing the box later never
 * turns "joined" back into "closed", so the box doesn't come back in 30 days.
 */
export const DROP_BOX_KEY = 'epfyi-drop-box';
export const DROP_BOX_JOINED = 'joined';
export const QUIET_DAYS = 30;

/** The event every signup form sends after the server reports success. */
export const JOINED_EVENT = 'epfyi:newsletter-joined';

/** Where a form sits, so the read-along box can tell its own signup from one elsewhere. */
export type SignupPlacement = 'inline' | 'read-along';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** Whether the box may show, from what's stored. */
export function boxAllowed(saved: string | null, now: number): boolean {
  if (saved === DROP_BOX_JOINED) return false;
  if (saved?.startsWith('closed:')) {
    const when = Date.parse(saved.slice(7));
    if (Number.isFinite(when) && now - when < QUIET_DAYS * 86_400_000) return false;
  }
  return true;
}

/**
 * The browser's localStorage, or undefined when there is none or the browser blocks it.
 * Some browsers throw on the mere read of `window.localStorage` when site storage is
 * blocked, so the read itself has to sit inside a try.
 */
export function browserStore(): Store | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

/** Remember a signup. Best effort: storage may be off. */
export function rememberJoined(store: Store | undefined): void {
  try {
    store?.setItem(DROP_BOX_KEY, DROP_BOX_JOINED);
  } catch {
    /* storage off: nothing to keep */
  }
}

/** Remember that the box was closed, unless the reader already joined. */
export function rememberClosed(store: Store | undefined, now: Date): void {
  try {
    if (!store || store.getItem(DROP_BOX_KEY) === DROP_BOX_JOINED) return;
    store.setItem(DROP_BOX_KEY, `closed:${now.toISOString()}`);
  } catch {
    /* storage off: nothing to keep */
  }
}
