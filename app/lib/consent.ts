/** Where the visitor's cookie choice is kept (localStorage), read by app/layout.tsx and CookieChoices. */
export const CONSENT_KEY = 'epfyi-consent';

/**
 * Timezones that get the cookie banner without asking. Only a hint: Google's
 * Consent Mode decides by region who starts with cookies off.
 */
export const EUROPE_TZ = '^(Europe\\/|Atlantic\\/(Reykjavik|Canary|Madeira|Azores|Faroe)$)';
