/**
 * El Paso's weather through the year: the National Weather Service's
 * 1991-2020 climate normals for El Paso, TX, copied from the NWS El Paso
 * office's area climate page on Dec 23, 2026. Highs and lows are °F, rain and
 * snow are inches. The annual line is the page's own (rain adds up to 8.78).
 */

export const CLIMATE_SOURCE = {
  name: 'National Weather Service El Paso, 1991-2020 climate normals',
  url: 'https://www.weather.gov/epz/epz_area_climate',
  checked: '2026-12-23',
};

export type MonthNormal = {
  month: string;
  short: string;
  high: number;
  low: number;
  rain: number;
  snow: number;
  /** One line for a visitor deciding when to come, read off the numbers above. */
  feel: string;
};

export const MONTH_NORMALS: MonthNormal[] = [
  { month: 'January', short: 'Jan', high: 58.6, low: 34.5, rain: 0.39, snow: 0.8, feel: 'Sunny, mild afternoons and freezing-close nights. Bring a real jacket.' },
  { month: 'February', short: 'Feb', high: 64.1, low: 38.9, rain: 0.4, snow: 0.2, feel: 'Warming up fast. Light jacket weather by day.' },
  { month: 'March', short: 'Mar', high: 71.9, low: 45.5, rain: 0.24, snow: 0, feel: 'Spring arrives early. Great hiking month in the Franklins.' },
  { month: 'April', short: 'Apr', high: 80, low: 53.3, rain: 0.17, snow: 0, feel: 'The driest month of the year. Warm days, cool evenings.' },
  { month: 'May', short: 'May', high: 88.7, low: 62.1, rain: 0.43, snow: 0, feel: 'Hot by afternoon. Patios and evenings are the sweet spot.' },
  { month: 'June', short: 'Jun', high: 97.1, low: 70.6, rain: 0.73, snow: 0, feel: 'The hottest month. Plan outdoor things for morning or after sunset.' },
  { month: 'July', short: 'Jul', high: 95.8, low: 73, rain: 1.58, snow: 0, feel: 'Monsoon season starts. Hot, with afternoon storms some days.' },
  { month: 'August', short: 'Aug', high: 94, low: 71.8, rain: 1.67, snow: 0, feel: 'The wettest month. Storms build in the afternoon and cool things off.' },
  { month: 'September', short: 'Sep', high: 88.3, low: 65.4, rain: 1.52, snow: 0, feel: 'Still warm, still a few storms, and the evenings start to ease.' },
  { month: 'October', short: 'Oct', high: 79.4, low: 54, rain: 0.59, snow: 0, feel: 'One of the nicest months to visit. Warm days, crisp nights.' },
  { month: 'November', short: 'Nov', high: 67, low: 42, rain: 0.43, snow: 0.5, feel: 'Pleasant and sunny by day, chilly once the sun goes down.' },
  { month: 'December', short: 'Dec', high: 57.8, low: 34.4, rain: 0.63, snow: 1.3, feel: 'The coolest month. The odd dusting of snow is possible.' },
];

export const ANNUAL_NORMAL = { high: 78.6, low: 53.8, rain: 8.78, snow: 2.8 };

export const SEASONS: { name: string; months: string; text: string }[] = [
  {
    name: 'Spring',
    months: 'March to May',
    text: 'Highs climb from the low 70s to the high 80s and it barely rains. It is a great stretch for hiking and patios.',
  },
  {
    name: 'Summer',
    months: 'June to August',
    text: 'June is the hottest month, with average highs near 97°F. July and August bring the monsoon: most of the year\u2019s rain falls in short afternoon storms. Do outdoor things early.',
  },
  {
    name: 'Fall',
    months: 'September to November',
    text: 'September is still warm with a few storms. October is one of the nicest months, with highs near 80°F and cool nights. November turns mild and sunny.',
  },
  {
    name: 'Winter',
    months: 'December to February',
    text: 'Days are sunny and mild, in the high 50s and 60s, and nights drop to the mid 30s. Snow is rare: under 3 inches in a whole year, on average.',
  },
];
