/**
 * The El Paso quiz at /quiz. Every answer is a fact this site already prints
 * with a source (the FAQ, the guides, the venue and sports pages), and each
 * question links to the page that has it, so playing the quiz is also a way
 * into the rest of the site. Checked December 28, 2026.
 */

export interface QuizQuestion {
  id: string;
  q: string;
  choices: string[];
  /** Index into choices. */
  answer: number;
  /** One sentence shown after answering. */
  why: string;
  href: string;
}

export const QUIZ: QuizQuestion[] = [
  { id: 'tz', q: 'Most of Texas runs on Central Time. What time zone is El Paso on?', choices: ['Central', 'Mountain', 'Pacific', 'Eastern'], answer: 1, why: 'El Paso, Hudspeth and the corner of Culberson County are on Mountain Time, an hour behind Austin and Dallas.', href: '/faq' },
  { id: 'area-code', q: 'What is El Paso’s area code?', choices: ['505', '575', '915', '956'], answer: 2, why: '915, along with nearby towns like Canutillo, Clint, Fabens and Vinton.', href: '/faq' },
  { id: 'airport', q: 'What is El Paso International Airport’s code?', choices: ['EPX', 'ELP', 'EPT', 'ELX'], answer: 1, why: 'ELP. Our airport guide covers parking, rides and the bus.', href: '/guides/el-paso-airport-guide' },
  { id: 'star-year', q: 'The Star on the Mountain has been lit every night since what year?', choices: ['1940', '1965', '1993', '2010'], answer: 2, why: 'El Paso Electric built the first star in 1940, but it has shone every night only since 1993.', href: '/guides/hidden-gems-el-paso' },
  { id: 'gators', q: 'How did the first alligators reach San Jacinto Plaza in 1883?', choices: ['By train from Florida', 'In a cigar box from New Orleans', 'Up the Rio Grande', 'From the El Paso Zoo'], answer: 1, why: 'Three alligators came from New Orleans in a cigar box. Their descendants lived in the plaza until 1965.', href: '/guides/hidden-gems-el-paso' },
  { id: 'chamizal', q: 'What caused the Chamizal border dispute between the U.S. and Mexico?', choices: ['A railroad survey', 'The Rio Grande changed course', 'A mapmaker’s typo', 'The Mexican Revolution'], answer: 1, why: 'The river moved, and the argument over the land lasted a century until the 1963 Chamizal Convention.', href: '/do/chamizal-national-memorial' },
  { id: 'wurlitzer', q: 'The Plaza Theatre’s Wurlitzer organ was once played every day where?', choices: ['A church in Juárez', 'The Sunland Park Mall food court', 'Sun Bowl Stadium', 'UTEP’s music hall'], answer: 1, why: 'Volunteers played it in the mall food court from 1998 until it went home to the Plaza in 2006.', href: '/guides/hidden-gems-el-paso' },
  { id: 'hardin', q: 'Which Old West gunfighter is buried in Concordia Cemetery?', choices: ['Billy the Kid', 'Doc Holliday', 'John Wesley Hardin', 'Wyatt Earp'], answer: 2, why: 'John Wesley Hardin. Billy the Kid’s El Paso story is a legend about the old San Elizario jail.', href: '/do/concordia-cemetery' },
  { id: 'lhakhang', q: 'UTEP’s Lhakhang, a traditional temple building, was a gift from which country?', choices: ['Nepal', 'Bhutan', 'Tibet', 'Mongolia'], answer: 1, why: 'Bhutan’s royal family gave it to UTEP. Its regular hours are Wednesdays and the first Saturday of the month, outside UTEP’s breaks.', href: '/guides/hidden-gems-el-paso' },
  { id: 'monsoon', q: 'The National Weather Service counts El Paso’s monsoon season as running when?', choices: ['January to March', 'April to May', 'June 15 to September 30', 'October to December'], answer: 2, why: 'June 15 to September 30, with thunderstorms peaking in July and August.', href: '/guides/weather-and-when-to-visit' },
  { id: 'hottest', q: 'Which month has El Paso’s highest average daytime high?', choices: ['May', 'June', 'August', 'September'], answer: 1, why: 'June, with an average high of about 97°F in the National Weather Service’s 1991-2020 normals. July is a hair cooler, and August is usually the wettest.', href: '/guides/weather-and-when-to-visit' },
  { id: 'rain', q: 'About how much rain does El Paso get in a normal year?', choices: ['Under 9 inches', 'About 20 inches', 'About 35 inches', 'Over 50 inches'], answer: 0, why: 'Under 9 inches. It is high desert.', href: '/guides/weather-and-when-to-visit' },
  { id: 'elevation', q: 'About how high above sea level is El Paso?', choices: ['760 feet', '1,760 feet', '3,760 feet', '6,760 feet'], answer: 2, why: 'About 3,760 feet, with the Franklin Mountains rising well above that.', href: '/faq' },
  { id: 'padres', q: 'The El Paso Chihuahuas are the Triple-A team of which MLB club?', choices: ['Texas Rangers', 'Houston Astros', 'San Diego Padres', 'Arizona Diamondbacks'], answer: 2, why: 'The San Diego Padres. The 2027 home opener is April 6.', href: '/sports' },
  { id: 'utep-conf', q: 'UTEP joined which conference for the 2026-27 season?', choices: ['Conference USA', 'Mountain West', 'Big 12', 'Sun Belt'], answer: 1, why: 'The Mountain West, so new rivals like UNLV, Wyoming and Air Force come to town.', href: '/sports' },
  { id: 'sun-bowl', q: 'Which brand became the Sun Bowl’s title sponsor in 2026?', choices: ['Tony the Tiger', 'Old El Paso', 'Hyundai', 'Wells Fargo'], answer: 1, why: 'Old El Paso replaced Tony the Tiger. The 93rd game is on December 31.', href: '/sports' },
  { id: 'dome', q: 'The stained-glass dome at Hotel Paso del Norte hangs in how many pieces?', choices: ['3', '17', '50', '112'], answer: 1, why: 'Seventeen pieces of Tiffany-style glass, 25 feet across.', href: '/guides/hidden-gems-el-paso' },
  { id: 'socorro', q: 'The Socorro Mission church standing today dates to what year?', choices: ['1598', '1691', '1843', '1912'], answer: 2, why: '1843. Floods took the earlier churches, and their painted ceiling beams were saved.', href: '/guides/hidden-gems-el-paso' },
  { id: 'rio-bosque', q: 'How big is Rio Bosque Wetlands Park?', choices: ['12 acres', '72 acres', '372 acres', '3,720 acres'], answer: 2, why: '372 acres, a City park run by UTEP, with birding tours.', href: '/do/rio-bosque-wetlands-park' },
  { id: 'hueco', q: 'How many self-guided permits a day does Hueco Tanks allow on North Mountain?', choices: ['7', '70', '700', 'No limit'], answer: 1, why: 'Seventy, so book ahead.', href: '/do/hueco-tanks' },
  { id: 'snow', q: 'How much snow does El Paso average in a year?', choices: ['None ever', 'Under 3 inches', 'About a foot', 'About 3 feet'], answer: 1, why: 'Under 3 inches, all of it between November and February.', href: '/guides/weather-and-when-to-visit' },
  { id: 'sales-tax', q: 'What is the sales tax inside El Paso city limits?', choices: ['6.25%', '7%', '8.25%', '10%'], answer: 2, why: '8.25%: the 6.25% state rate plus local taxes.', href: '/faq' },
  { id: 'ballpark-reentry', q: 'Leave Southwest University Park mid-game. Can you get back in?', choices: ['Yes, any time', 'Yes, with a hand stamp', 'Only before the 5th inning', 'No'], answer: 3, why: 'No. The ballpark has no re-entry, and it is cashless too.', href: '/venues/southwest-university-park' },
  { id: 'dog-parks', q: 'Where can a leashed dog walk the trails with you?', choices: ['Guadalupe Peak', 'Chamizal National Memorial', 'Hueco Tanks’ North Mountain', 'Inside the Plaza Theatre'], answer: 1, why: 'Chamizal welcomes leashed pets on its trails. Guadalupe Peak and Hueco’s rock areas are off limits.', href: '/guides/dog-friendly-el-paso' },
];

/** How many questions one round asks. */
export const ROUND = 10;

/** A short verdict for a score out of ROUND. */
export function verdict(score: number): string {
  if (score >= 9) return 'Certified Chuco. You could give the tour.';
  if (score >= 7) return 'Sun City regular. You know your way around.';
  if (score >= 4) return 'Getting there. A weekend downtown would sort you out.';
  return 'Welcome to El Paso. Start with our first 48 hours.';
}
