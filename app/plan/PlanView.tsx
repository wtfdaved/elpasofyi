'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import PlanForm from '../components/PlanForm';
import SaveButton from '../components/SaveButton';
import PhotoCredits from '../components/PhotoCredits';
import { buildPlan, parsePlan, LENGTHS, WHO } from '../lib/planner';
import { CATALOG, idFromHref } from '../lib/catalog';
import { STAYS } from '../content/stays';
import BookStay, { AFFILIATE_NOTE } from '../components/BookStay';
import BookingBox from '../components/BookingBox';

export default function PlanView() {
  const params = useSearchParams();
  const input = parsePlan(new URLSearchParams(params.toString()));
  const days = buildPlan(input);
  const byId = new Map(CATALOG.map((c) => [c.id, c]));
  const photoKeys: string[] = [];

  const len = LENGTHS.find((l) => l.id === input.length)!;
  const who = WHO.find((w) => w.id === input.who)!;
  const multi = days.length > 1;

  return (
    <div className="container-custom grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">
        <p className="eyebrow">Your plan</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">
          {len.label} in El Paso, {who.label.toLowerCase()}
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">
          Built from our own guides and listings. Tap the heart on anything you want to keep, and it lands in your trip.
        </p>

        <ol className="mt-10 space-y-12">
          {days.map((day, i) => (
            <li key={day.key}>
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-sand-line pb-3">
                <h2 className="text-2xl sm:text-3xl">
                  {multi && <span className="text-sun">Day {i + 1}: </span>}
                  {day.title}
                </h2>
                <Link href={day.source.href} className="text-sm font-bold text-teal hover:text-teal-deep">
                  From: {day.source.label}
                </Link>
              </div>
              <ol className="mt-5 grid gap-4">
                {day.stops.map((s) => {
                  const id = idFromHref(s.href);
                  const item = id ? byId.get(id) : undefined;
                  if (item?.photo && id) photoKeys.push(id);
                  return (
                    <li key={`${day.key}-${s.title}`} className="flex gap-4 rounded-xl2 border border-sand-line bg-white p-4 sm:p-5">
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
                      </div>
                      {id && item ? <SaveButton id={id} name={item.name} compact /> : null}
                    </li>
                  );
                })}
              </ol>
            </li>
          ))}
        </ol>

        <section className="mt-14 rounded-xl2 bg-dusk p-7 text-white sm:p-9">
          <h2 className="text-3xl text-white">Where to sleep</h2>
          <p className="mt-2 max-w-xl text-white/80">
            Stay downtown and most of this plan is a short drive or a walk away.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {STAYS.slice(0, 4).map((s) => (
              <li key={s.slug} className="flex flex-col rounded-xl bg-white/10 p-4">
                <p className="font-bold">{s.name}</p>
                <p className="flex-1 text-sm text-white/75">
                  {s.kind} · {s.price}
                </p>
                <BookStay stay={s} campaign="plan_page" className="mt-3 self-start bg-white !text-ink hover:!bg-teal-soft" />
              </li>
            ))}
          </ul>
          <Link href="/stay" className="mt-6 inline-flex items-center gap-2 font-bold text-white underline underline-offset-4">
            All places to stay <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-4 text-xs text-white/70">{AFFILIATE_NOTE}</p>
        </section>

        <PhotoCredits keys={photoKeys} className="mt-8" />
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <PlanForm key={params.toString()} initial={input} submitLabel="Update my plan" />
        <p className="mt-4 text-sm text-ink-faint">
          Hours change. Check each place before you go.
        </p>
        <div className="mt-6 space-y-4">
          <BookingBox kind="cars" campaign="plan_page" />
          <BookingBox kind="tours" campaign="plan_page" />
        </div>
      </aside>
    </div>
  );
}
