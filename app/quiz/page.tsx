import type { Metadata } from 'next';
import PageHero from '../components/PageHero';
import Breadcrumbs from '../components/Breadcrumbs';
import WeekendDropSignup from '../components/WeekendDropSignup';
import QuizGame from './QuizGame';
import { QUIZ, ROUND } from '../content/quiz';

export const metadata: Metadata = {
  title: 'How El Paso Are You? Take the El Paso Quiz',
  description: `${ROUND} questions on El Paso trivia, history, weather and sports, from a pool of ${QUIZ.length}. A new mix every round, with the answer explained after each one.`,
  alternates: { canonical: '/quiz' },
};

export default function QuizPage() {
  return (
    <>
      <PageHero
        eyebrow="El Paso quiz"
        title="How El Paso are you?"
        dek={`${ROUND} questions on the Sun City, from alligators in the plaza to the star on the mountain. A new mix every time you play, and every answer comes with the story.`}
      />
      <div className="container-custom max-w-3xl py-10 sm:py-12">
        <Breadcrumbs items={[{ label: 'El Paso quiz' }]} className="mb-6" />
        <QuizGame />
        <p className="mt-4 text-xs text-ink-faint">Nothing is saved or sent. Every answer comes from a page on this site with its source.</p>
        <WeekendDropSignup className="mt-12" />
      </div>
    </>
  );
}
