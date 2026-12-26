/**
 * The one way search text is normalized, shared by the index (built on the
 * server) and the search box (in the browser), so both sides match the same.
 * Kept free of content imports so the search box stays small.
 *
 *  - lowercase, accents dropped (Juárez = Juarez)
 *  - apostrophes dropped (Ardovino’s = Ardovino's = Ardovinos)
 *  - "L&J", "L & J" and "L and J" all become "lj"; any other & becomes "and"
 *  - other punctuation becomes a space (2-step = 2 step)
 */
export function normalize(s: string): string {
  return ` ${s} `
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’‘`]/g, '')
    .replace(/(?<![a-z0-9])([a-z])\s*(?:&|\band\b)\s*([a-z])(?![a-z0-9])/g, '$1$2')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** The words of a query worth matching: two letters or more, or any number. */
export const queryTerms = (q: string) => normalize(q).split(' ').filter((t) => t.length > 1 || /\d/.test(t));

/**
 * Scores an item. An exact name match ranks first, then the whole query at the
 * start of or inside a name. Then, word by word: a whole word in the name
 * counts most, an event name inside a story next, the start of a word in the
 * name next, then the page's text. Every word has to hit somewhere.
 */
export function scoreItem(item: { title: string; text: string; names?: string }, terms: string[], phrase: string): number {
  const title = normalize(item.title);
  const t0 = ` ${title} `;
  const names = ` ${item.names ?? ''} `;
  const text = ` ${item.text} `;
  let total = 0;
  if (title === phrase) total += 100;
  else if (title.startsWith(`${phrase} `)) total += 40;
  else if (t0.includes(` ${phrase} `)) total += 25;
  else if (terms.length > 1 && (names.includes(` ${phrase} `) || text.includes(` ${phrase} `))) total += 6;
  for (const t of terms) {
    if (t0.includes(` ${t} `)) total += title.startsWith(`${t} `) || title === t ? 16 : 14;
    else if (names.includes(` ${t} `)) total += 10;
    else if (t0.includes(` ${t}`)) total += 8;
    else if (title.includes(t)) total += 5;
    else if (text.includes(` ${t} `)) total += 4;
    else if (text.includes(` ${t}`)) total += 3;
    else if (text.includes(t)) total += 1;
    else return 0;
  }
  return total;
}
