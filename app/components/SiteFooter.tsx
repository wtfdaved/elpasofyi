import Link from 'next/link';
import { ChevronRight, Instagram, Mail, Music2 } from 'lucide-react';
import { FOOTER_LEGAL, FOOTER_NAV, SITE } from '../content/site';
import MountainRange from './MountainRange';
import { LogoMark } from './Logo';
import { CookieChoicesButton } from './CookieChoices';
import InstallApp from './InstallApp';

const SOCIAL = [
  { label: 'Instagram', href: SITE.social.instagram, Icon: Instagram, external: true },
  { label: 'TikTok', href: SITE.social.tiktok, Icon: Music2, external: true },
  { label: 'Email', href: `mailto:${SITE.email}`, Icon: Mail, external: false },
];

const LEGAL = 'inline-flex min-h-[44px] items-center text-white/75 underline-offset-4 hover:text-white hover:underline md:min-h-[32px]';

/** The links live in FOOTER_NAV (content/site.ts), which says what belongs here and what does not. */
export default function SiteFooter() {
  return (
    <footer className="site-footer relative mt-24 bg-dusk text-white">
      <MountainRange className="absolute left-0 top-px h-16 w-full -translate-y-full text-dusk" showStar={false} />

      <div className="container-custom pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-10 md:pt-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <Link href="/" aria-label="elpaso.fyi home" className="flex items-center gap-3 font-heading text-2xl font-bold">
                <LogoMark className="h-10 w-10" ring />
                <span>
                  elpaso<span className="text-gold">.</span>fyi
                </span>
              </Link>
              <ul className="flex items-center gap-2">
                {SOCIAL.map(({ label, href, Icon, external }) => (
                  <li key={label}>
                    <a
                      href={href}
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      aria-label={label}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 text-white/85 transition-colors hover:border-white hover:text-white"
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              An independent guide to El Paso, Texas, written here and checked by hand.
            </p>

            {/* Same card as Plan a Trip in the menu. */}
            <Link
              href="/newsletter"
              className="group mt-5 flex items-center gap-3 rounded-card bg-teal px-4 py-3 text-white transition-colors hover:bg-teal-deep"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold leading-tight">Get The Weekend Drop</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-white/85">One free email a week on what to do</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-white/80 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <InstallApp tone="dark" className="mt-5" />
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:col-span-7">
            {FOOTER_NAV.map((group, i) => (
              <div key={group.title} className={i === 2 ? 'col-span-2 sm:col-span-1' : ''}>
                <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold">{group.title}</h2>
                <ul className={`mt-1.5 md:mt-3 ${i === 2 ? 'grid grid-cols-2 gap-x-6 sm:block' : ''}`}>
                  {group.links.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="inline-flex min-h-[44px] items-center text-[15px] font-semibold leading-snug text-white/85 underline-offset-4 hover:text-white hover:underline md:min-h-[36px]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-8 border-t border-white/15 pt-4 text-[13px] leading-relaxed text-white/65 md:mt-10">
          <div className="flex flex-wrap items-center justify-between gap-x-8">
            <p>
              © {new Date().getFullYear()} {SITE.name}. Made in the Sun City.
            </p>
            <ul className="flex flex-wrap items-center gap-x-6">
              {FOOTER_LEGAL.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={LEGAL}>
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieChoicesButton className={LEGAL} />
              </li>
            </ul>
          </div>
          <p className="mt-1">
            Not affiliated with the City of El Paso. Hours and details change, so always confirm with the business before you go.
          </p>
        </div>
      </div>
    </footer>
  );
}
