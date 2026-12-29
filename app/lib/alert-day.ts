/**
 * Whether a game-day alert is over for the El Paso day it is now. `today` is
 * null before the page has loaded in the browser: then the alert shows as
 * the build left it. An alert runs through the end of its `until` day.
 */
export function alertOver(until: string, today: string | null): boolean {
  return today !== null && today > until;
}
