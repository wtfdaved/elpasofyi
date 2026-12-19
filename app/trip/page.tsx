import type { Metadata } from 'next';
import PageHero from '../components/PageHero';
import TripView from './TripView';

export const metadata: Metadata = {
  title: 'My El Paso Trip',
  description: 'The places and things to do you saved on elpaso.fyi.',
  alternates: { canonical: '/trip' },
  robots: { index: false, follow: true },
};

export default function TripPage() {
  return (
    <>
      <PageHero
        eyebrow="My trip"
        title="Your saved places"
        dek="Saved in this browser only. Nothing is sent to us, and there is no account to make."
      />
      <div className="container-custom py-12">
        <TripView />
      </div>
    </>
  );
}
