'use server';

import { SITE } from '@/app/content/site';
import { BEEHIIV_API, beehiivConfig } from '@/app/lib/beehiiv';

type Result = {
  success: boolean;
  message: string;
  /** Set when the signup could not go through here, so the form can link to beehiiv. */
  fallbackUrl?: string;
};

const SUCCESS = 'You are on the list. Look out for The Weekend Drop.';
const FALLBACK = 'Our signup box is having trouble. You can join on our newsletter page instead.';

function fallback(reason: string, detail?: unknown): Result {
  // The reason goes to the server log (Vercel → Logs), never to the visitor.
  console.error(`Newsletter signup failed: ${reason}`, detail ?? '');
  return { success: false, message: FALLBACK, fallbackUrl: SITE.newsletterSignupUrl };
}

export async function subscribeToNewsletter(formData: FormData): Promise<Result> {
  const email = formData.get('email');
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return { success: false, message: 'Please enter a valid email address.' };
  }

  const { apiKey, publicationId } = beehiivConfig();
  if (!apiKey || !publicationId) {
    return fallback('BEEHIIV_API_KEY or BEEHIIV_PUBLICATION_ID is not set on this deployment.');
  }

  try {
    const response = await fetch(`${BEEHIIV_API}/publications/${publicationId}/subscriptions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim(),
        send_welcome_email: true,
        reactivate_existing: false,
        utm_source: 'elpaso.fyi',
        utm_medium: 'website',
        utm_campaign: 'weekend-drop-form',
        referring_site: SITE.url,
      }),
      cache: 'no-store',
    });

    if (response.ok || response.status === 409) {
      return { success: true, message: SUCCESS };
    }

    const body = await response.text();
    return fallback(`beehiiv answered ${response.status}.`, body.slice(0, 500));
  } catch (error) {
    return fallback('could not reach beehiiv.', error);
  }
}
