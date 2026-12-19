import type { Metadata } from 'next';
import { Suspense } from 'react';
import PlanView from './PlanView';

export const metadata: Metadata = {
  title: 'Plan Your El Paso Trip',
  description:
    'Pick your dates, who is coming and what you like, and get a day-by-day El Paso plan that keeps each day in one part of town and only sends you where things are open.',
  alternates: { canonical: '/plan' },
};

export default function PlanPage() {
  return (
    <Suspense fallback={<div className="container-custom py-20 text-ink-faint">Building your plan…</div>}>
      <PlanView />
    </Suspense>
  );
}
