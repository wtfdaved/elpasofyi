import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '../components/PageHero';
import BadgeFinder from '../components/BadgeFinder';
import { BADGE_TARGETS, WEB_BADGE } from '../lib/badge';
import { SITE } from '../content/site';

export const metadata: Metadata = {
  title: 'Free "Featured on elpaso.fyi" badge',
  description:
    'Restaurants, bars, museums and parks on the elpaso.fyi Eat and Do lists can add a free "Featured on elpaso.fyi" badge to their website and social posts. Find your place and copy the code.',
  alternates: { canonical: '/badge' },
};

const STEPS = [
  {
    title: 'Find your place',
    body: 'Search below for your restaurant, bar, museum or park. Every place on our Eat and Do lists has its own badge page.',
  },
  {
    title: 'Pick what you need',
    body: 'Copy a few lines of code for your website, or download a square post and a story for Instagram, Facebook and TikTok.',
  },
  {
    title: 'Share it',
    body: 'The badge links to your page on elpaso.fyi, so people can see why we picked you, get directions and find what is close by.',
  },
];

const RULES = [
  'The badge is free, and it stays free. We do not sell it.',
  'It is only for places on our Eat and Do lists. A place gets on those lists because we would send a friend there, never because it paid.',
  'Using the badge, or not, never changes where a place shows up on our lists.',
  'Our paid sponsor card is a separate thing, and paying for it does not come with a badge.',
  'Please use the badge as it is. Do not change its colors or words, or put it next to anything that suggests we endorse a product.',
  'If a place closes or leaves our lists, its badge page goes away and the badge stops pointing to a listing.',
];

export default function BadgePage() {
  const items = BADGE_TARGETS.map(({ name, kind, area, kit, group }) => ({ name, kind, area, kit, group }));
  const { width, height } = WEB_BADGE;

  return (
    <>
      <PageHero
        eyebrow="For places on our lists"
        title="Show your fans you are on elpaso.fyi"
        dek="If your place is on our Eat or Do lists, you can add a free Featured badge to your website and posts. It sends people to your page here, where they can see why we picked you."
      >
        <div className="flex flex-wrap items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/badge/light.svg" alt="Featured on elpaso.fyi badge, light version" width={width} height={height} />
          <div className="rounded-2xl bg-dusk p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/badge/dark.svg" alt="Featured on elpaso.fyi badge, dark version" width={width} height={height} />
          </div>
        </div>
      </PageHero>

      <div className="container-custom py-12 sm:py-16">
        <section aria-labelledby="how-h">
          <h2 id="how-h" className="text-2xl">
            How it works
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="card p-6">
                <p className="text-sm font-bold text-sun">{i + 1}</p>
                <h3 className="mt-1 text-lg">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14" aria-labelledby="find-h">
          <h2 id="find-h" className="sr-only">
            Find your place
          </h2>
          <BadgeFinder items={items} />
        </section>

        <section className="mt-14 border-t border-sand-line pt-10" aria-labelledby="rules-h">
          <h2 id="rules-h" className="text-2xl">
            The fine print, in plain words
          </h2>
          <ul className="mt-5 max-w-3xl space-y-3">
            {RULES.map((r) => (
              <li key={r} className="flex gap-3 text-[1.0625rem] leading-relaxed text-ink-soft">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sun" />
                {r}
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-ink-faint">
            Not on our lists yet? You can{' '}
            <Link href="/submit" className="text-sun underline underline-offset-4">
              suggest a place
            </Link>
            , and we check it the same way as every other listing. Looking for the paid spot instead? That is on{' '}
            <Link href="/featured" className="text-sun underline underline-offset-4">
              our sponsor page
            </Link>
            . Questions about the badge go to{' '}
            <a href={`mailto:${SITE.email}`} className="text-sun underline underline-offset-4">
              {SITE.email}
            </a>
            .
          </p>
        </section>
      </div>
    </>
  );
}
