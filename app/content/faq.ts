/**
 * El Paso basics at /faq: the quick questions visitors and new arrivals type
 * into a search box. Each answer names its source; answers that point to one
 * of our own guides use that guide's checked facts. Answers may use [label](url)
 * links. Checked on FAQ_CHECKED.
 */

export const FAQ_CHECKED = '2026-12-27';

export interface FaqItem {
  q: string;
  a: string;
  source?: { label: string; url: string };
}

export interface FaqGroup {
  title: string;
  items: FaqItem[];
}

export const FAQ: FaqGroup[] = [
  {
    title: 'The basics',
    items: [
      {
        q: 'What time zone is El Paso in?',
        a: 'Mountain Time, unlike most of Texas. El Paso and Hudspeth counties and the northwest corner of Culberson County run on Mountain Time, so El Paso is an hour behind Austin, Dallas and Houston. Texas observes daylight saving time, so clocks change in March and November.',
        source: { label: 'Time in Texas (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Time_in_Texas' },
      },
      {
        q: 'What is El Paso’s area code?',
        a: '915. The Public Utility Commission of Texas lists El Paso under 915, along with nearby towns such as Canutillo, Clint, Fabens and Vinton.',
        source: { label: 'Public Utility Commission of Texas, area code 915', url: 'https://www.puc.texas.gov/industry/maps/areacodes/exchangelist/?ac=915' },
      },
      {
        q: 'What is the airport, and its code?',
        a: 'El Paso International Airport, code ELP. The FAA describes it as north and east of the city and about 3.5 miles north of the border. Our [getting around guide](/guides/getting-around-el-paso) covers the ride downtown, and [where to stay](/stay) lists airport hotels.',
        source: { label: 'FAA, El Paso International Airport (ELP)', url: 'https://www.faa.gov/elp' },
      },
      {
        q: 'How many people live in El Paso?',
        a: '678,815 people lived in the city at the 2020 census, which makes it one of the largest cities in Texas. With Ciudad Juárez across the river, the metro area on both sides of the border is far larger.',
        source: { label: 'El Paso, Texas (Wikipedia, from the 2020 census)', url: 'https://en.wikipedia.org/wiki/El_Paso' },
      },
      {
        q: 'How high is El Paso?',
        a: 'About 3,760 feet above sea level, and the Franklin Mountains rise well above that in the middle of town. The air is dry and the sun is strong, so carry more water than you think you need, especially on a hike.',
        source: { label: 'El Paso, Texas (Wikipedia)', url: 'https://en.wikipedia.org/wiki/El_Paso' },
      },
      {
        q: 'What is the sales tax in El Paso?',
        a: '8.25% inside the city limits: the 6.25% Texas state rate plus local taxes, which is as high as Texas allows. Outside city limits in El Paso County it can be lower.',
        source: { label: 'Stripe, Texas sales tax rates by city', url: 'https://stripe.com/resources/more/texas-sales-tax-rate' },
      },
    ],
  },
  {
    title: 'Visiting',
    items: [
      {
        q: 'When is the best time to visit El Paso?',
        a: 'October through April is the easy answer for being outside: our weather guide puts April and October highs around 80°F. Summer afternoons are hot, and the National Weather Service counts monsoon season from June 15 to September 30, with thunderstorms peaking in July and August. Our [weather guide](/guides/weather-and-when-to-visit) goes month by month, and [this week’s forecast](/weather) is from the National Weather Service.',
      },
      {
        q: 'What is El Paso known for?',
        a: 'Border Mexican food, the Franklin Mountains inside the city, missions older than the United States, and a city that lives with Ciudad Juárez across the river. [Our first 48 hours](/guides/first-48-hours-in-el-paso) is the quick version, and [the Best of El Paso lists](/best) go place by place.',
      },
      {
        q: 'What food is El Paso known for?',
        a: 'Red chile enchiladas, chile con queso, machaca, rolled tacos in tomato broth, barbacoa on weekend mornings and pan dulce. See [the best Mexican food](/best/mexican-food), [the best tacos](/best/tacos) and [the dishes to try](/eat#must-try).',
      },
      {
        q: 'Do I need a passport to walk into Juárez and back?',
        a: 'To come back into the U.S. by land, a U.S. citizen 16 or older needs a passport book, a passport card, an enhanced driver’s license or a trusted traveler card such as SENTRI. Children under 16 can use a birth certificate. Read [crossing into Juárez](/guides/crossing-into-juarez) first, and check [border wait times](/border-wait-times) before you go.',
        source: { label: 'U.S. Customs and Border Protection, WHTI questions', url: 'https://www.cbp.gov/travel/us-citizens/western-hemisphere-travel-initiative/faqs' },
      },
      {
        q: 'Can I get around El Paso without a car?',
        a: 'Downtown, yes: it is walkable, and the streetcar loops through downtown and up to UTEP. For the mountains, the Mission Trail and day trips you will want a car. Our [getting around guide](/guides/getting-around-el-paso) has the streetcar, buses and rideshare.',
      },
      {
        q: 'Where should I stay in El Paso?',
        a: 'For a first visit, downtown: it is the one part of El Paso you can see on foot. Stay near UTEP for a Sun Bowl or Miners game, by the airport for an early flight or Fort Bliss, on the West Side for the Franklin Mountains, and on the East Side for the Mission Trail. [Where to stay](/stay) compares each part of town.',
      },
      {
        q: 'What are the best day trips from El Paso?',
        a: 'White Sands National Park (the National Park Service puts it about 1.5 hours away), Hueco Tanks, Old Mesilla next to Las Cruces, Guadalupe Mountains National Park and Carlsbad Caverns. Our [day trips guide](/guides/day-trips-from-el-paso) has the directions and the permits you need.',
      },
      {
        q: 'What is there to do for free?',
        a: 'A lot: most of the downtown museums, the murals, Scenic Drive at sunset, Chamizal and the plazas. See [every free listing](/best/free-things-to-do) and our [free things to do guide](/guides/free-things-to-do-in-el-paso).',
      },
    ],
  },
  {
    title: 'Living here',
    items: [
      {
        q: 'I am moving to El Paso. Where do I start?',
        a: 'Start with [new to El Paso](/guides/new-to-el-paso). Coming with the Army? Read [moving to El Paso for Fort Bliss](/guides/moving-to-el-paso-fort-bliss). Starting at UTEP? Read [moving to El Paso for UTEP](/guides/moving-to-el-paso-for-utep). [The neighborhood guides](/neighborhoods) go part of town by part of town.',
      },
      {
        q: 'Where do I find out what is going on this week?',
        a: '[Today in El Paso](/today) has the forecast, the border and what is open today, [this weekend](/this-weekend) has our event picks, and you can [subscribe to our events calendar](/events) in Google, Apple or Outlook. [The Weekend Drop](/#newsletter), our free email of weekend picks, is coming soon.',
      },
    ],
  },
];
