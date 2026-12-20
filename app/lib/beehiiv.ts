/**
 * Shared beehiiv settings for The Weekend Drop. Values come from the hosting
 * environment (Vercel → Settings → Environment Variables, Production):
 *   BEEHIIV_API_KEY         an API key from beehiiv → Settings → API
 *   BEEHIIV_PUBLICATION_ID  the publication id, starting with pub_
 */

export const BEEHIIV_API = 'https://api.beehiiv.com/v2';

export function beehiivConfig() {
  const apiKey = process.env.BEEHIIV_API_KEY?.trim() || '';
  const publicationId = process.env.BEEHIIV_PUBLICATION_ID?.trim() || '';
  return { apiKey, publicationId };
}
