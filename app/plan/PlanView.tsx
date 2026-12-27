'use client';

import PrintButton from '../components/PrintButton';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CalendarCheck, Footprints, Info, Navigation } from 'lucide-react';
import PlanForm from '../components/PlanForm';
import SaveButton from '../components/SaveButton';
import PhotoCredits from '../components/PhotoCredits';
import { buildPlan, parsePlan, LENGTHS, WHO } from '../lib/planner';
import { CATALOG, idFromHref } from '../lib/catalog';
import { STAYS } from '../content/stays';
import BookStay, { AFFILIATE_NOTE } from '../components/BookStay';
import VisitorGuideCard from '../components/VisitorGuideCard';
import BookingBox from '../components/BookingBox';

export default function PlanView() {
  const params = useSearchParams();
  const input = parsePlan(new URLSearchParams(params.toString()));
  const { days, notes } = buildPlan(input);
  const byId = new Map(CATALOG.map((c) => [c.id, c]));
  const photoKeys: string[] = [];

  const len = LENGTHS.find((l) => l.id === input.length)!;
  const who = WHO.find((w) => w.id === input.who)!;
  const multi = days.length > 1;
  const range = days.length
    ? multi
      ? `${days[0].dateLabel} to ${days[days.length - 1].dateLabel}`
      : days[0].dateLabel
    : '';

  return (
    <div className="container-custom grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">
        <p className="eyebrow">Your plan</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">
          {len.label} in El Paso, {who.label.toLowerCase()}
        </h1>
        {range && <p className="mt-3 text-lg font-bold text-ink-soft">{range}</p>}
        <p className="mt-2 max-w-2xl text-ink-soft">
          Each day stays in one part of town, so you spend your time there and not in the car. Tap the heart on anything you
          want to keep, and it lands in your trip.
        </p>
        <PrintButton label="Print this plan" className="mt-4" />

        {notes.length > 0 && (
          <ul className="mt-6 space-y-2 rounded-xl2 border border-sand-line bg-teal-soft p-5">
            {notes.map((n) => (
              <li key={n} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> {n}
              </li>
            ))}
          </ul>
        )}

        <ol className="mt-10 space-y-14">
          {days.map((day, i) => (
            <li key={day.key}>
              <div className="border-b border-sand-line pb-3">
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-sun">
                  {multi ? `Day ${i + 1} · ` : ''}
                  {day.dateLabel}
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl">{day.title}</h2>
                <p className="mt-1 text-sm text-ink-faint">{day.area}</p>
              </div>
              <ol className="relative mt-6 space-y-4 border-l-2 border-sand-line pl-6">
                {day.stops.map((s) => {
                  const id = idFromHref(s.href);
                  const item = id ? byId.get(id) : undefined;
                  if (item?.photo && id && !photoKeys.includes(id)) photoKeys.push(id);
                  return (
                    <li key={`${day.key}-${s.time}-${s.title}`} className="relative">
                      <span aria-hidden className="absolute -left-[1.95rem] top-5 h-3.5 w-3.5 rounded-full border-2 border-white bg-sun" />
                      {s.hop && (
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-ink-faint">
                          <Footprints className="h-3.5 w-3.5" /> {s.hop}
                        </p>
                      )}
                      <div className="flex gap-4 rounded-xl2 border border-sand-line bg-white p-4 sm:p-5">
                        {item?.photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.photo} alt="" className="hidden h-24 w-32 shrink-0 rounded-xl object-cover sm:block" />
                        ) : null}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold uppercase tracking-[0.12em] text-sun">{s.time}</p>
                          <h3 className="mt-1 text-lg">
                            {s.href ? (
                              <Link href={s.href} className="hover:text-teal">
                                {s.title}
                              </Link>
                            ) : (
                              s.title
                            )}
                          </h3>
                          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.detail}</p>
                          {s.note && <p className="mt-2 text-xs leading-relaxed text-ink-faint">{s.note}</p>}
                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold">
                            {s.open && (
                              <span className="flex items-center gap-1 text-teal-deep">
                                <CalendarCheck className="h-3.5 w-3.5" /> {s.open}
                              </span>
                            )}
                            <a
                              href={s.mapsHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-ink-soft hover:text-teal"
                            >
                              <Navigation className="h-3.5 w-3.5" /> Directions
                            </a>
                          </div>
                        </div>
                        {id && item ? <SaveButton id={id} name={item.name} compact /> : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
              {day.more && (
                <Link href={day.more.href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal hover:text-teal-deep">
                  More on this: {day.more.label} <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </li>
          ))}
        </ol>

        {days.length === 0 && (
          <p className="mt-10 rounded-xl2 border border-sand-line bg-white p-6 text-ink-soft">
            We couldn&apos;t fit a full day around closures on that date. Try the day before or after.
          </p>
        )}

        <section className="mt-14 rounded-xl2 bg-dusk p-7 text-white sm:p-9">
          <h2 className="text-3xl text-white">Where to sleep</h2>
          <p className="mt-2 max-w-xl text-white/80">
            Stay downtown and most of this plan is a short drive or a walk away.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {STAYS.filter((s) => s.bookable !== false)
              .slice(0, 4)
              .map((s) => (
                <li key={s.slug} className="flex flex-col rounded-xl bg-white/10 p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-white/70">{s.bestFor}</p>
                  <p className="mt-1 font-bold">{s.name}</p>
                  <p className="flex-1 text-sm text-white/75">
                    {s.kind} · {s.price}
                  </p>
                  <BookStay stay={s} campaign="plan_page" className="mt-3 self-start bg-white !text-ink hover:!bg-teal-soft" />
                </li>
              ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            <Link href="/stay" className="inline-flex items-center gap-2 font-bold text-white underline underline-offset-4">
              Compare all places to stay <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/stay#live-map" className="inline-flex items-center gap-2 font-bold text-white underline underline-offset-4">
              See live prices on a map <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-4 text-xs text-white/70">{AFFILIATE_NOTE}</p>
        </section>

        <PhotoCredits keys={photoKeys} className="mt-8" />
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <PlanForm key={params.toString()} initial={input} submitLabel="Update my plan" />
        <div className="mt-6 space-y-4">
          <BookingBox kind="cars" campaign="plan_page" />
          <BookingBox kind="tours" campaign="plan_page" />
          <VisitorGuideCard placement="plan-sidebar" />
        </div>
      </aside>
    </div>
  );
}
