/**
 * The neighborhood match quiz at /neighborhoods/match: the questions and the
 * scoring, kept apart from the page so a test can check every answer path.
 */

export type Weights = Record<string, number>;

export interface Question {
  q: string;
  options: { label: string; w: Weights }[];
}

/**
 * Three quick questions, each answer adding points to the parts of town our
 * neighborhood profiles say fit it (their "go if" lines). Ties go to the
 * earlier neighborhood in the list for the order shown, and equal top scores show as joint matches. Runs only in the browser; nothing is saved.
 */
export const QUESTIONS: Question[] = [
  {
    q: 'What would make the trip?',
    options: [
      { label: 'Dinner, a show and a bar, all on foot', w: { downtown: 3, 'kern-place': 2 } },
      { label: 'Murals, old houses and border history', w: { 'segundo-barrio': 3, 'sunset-heights': 2, 'lower-valley-mission-valley': 1 } },
      { label: 'Mountains and trailheads', w: { 'west-side-upper-valley': 3, northeast: 3 } },
      { label: 'Missions and the oldest history in the region', w: { 'lower-valley-mission-valley': 3, 'across-the-line': 1 } },
      { label: 'Patios and a night out near UTEP', w: { 'kern-place': 3, downtown: 1 } },
      { label: 'Seeing both sides of the border', w: { 'across-the-line': 3, 'segundo-barrio': 2 } },
      { label: 'Historic houses and hillside views', w: { 'sunset-heights': 4, 'five-points-manhattan-heights': 1 } },
    ],
  },
  {
    q: 'How do you want to get around?',
    options: [
      { label: 'Walk as much as I can', w: { downtown: 2, 'kern-place': 2, 'sunset-heights': 1, 'segundo-barrio': 1 } },
      { label: 'I have a car and like to explore', w: { 'west-side-upper-valley': 1, 'east-side': 2, 'lower-valley-mission-valley': 1, northeast: 1 } },
      { label: 'A little of both', w: { 'five-points-manhattan-heights': 2, 'sunset-heights': 1, 'west-side-upper-valley': 1 } },
    ],
  },
  {
    q: 'And what else?',
    options: [
      { label: 'The widest choice of restaurants', w: { 'west-side-upper-valley': 2, 'east-side': 2 } },
      { label: 'Somewhere that is changing right now', w: { 'five-points-manhattan-heights': 3, downtown: 1 } },
      { label: 'Visiting someone at Fort Bliss', w: { northeast: 3, 'east-side': 1 } },
      { label: 'Heading out to the desert past town', w: { 'east-side': 3, northeast: 1 } },
      { label: 'Just get me close to the action', w: { downtown: 2, 'kern-place': 1 } },
    ],
  },
];

/** Points per neighborhood for one set of answers (an option index per question). */
export function scoreAnswers(answers: number[]): Map<string, number> {
  const score = new Map<string, number>();
  answers.forEach((a, qi) => {
    for (const [slug, pts] of Object.entries(QUESTIONS[qi].options[a].w)) score.set(slug, (score.get(slug) ?? 0) + pts);
  });
  return score;
}

/**
 * The top match (every neighborhood tied on the top score, in list order) and
 * the next best one, from the neighborhoods in list order.
 */
export function rankMatches<T extends { slug: string }>(hoods: T[], answers: number[]): { top: T[]; next?: T } {
  const score = scoreAnswers(answers);
  const ranked = [...hoods].sort((x, y) => (score.get(y.slug) ?? 0) - (score.get(x.slug) ?? 0));
  const best = score.get(ranked[0]?.slug) ?? 0;
  const top = ranked.filter((h) => (score.get(h.slug) ?? 0) === best);
  return { top, next: ranked[top.length] };
}
