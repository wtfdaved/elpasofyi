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
        dek="Saved on this device only, with no account to make. Sharing makes a link that carries the places you saved."
      />
      <div className="container-custom py-12">
        <TripView />
      </div>
    </>
  );
}
