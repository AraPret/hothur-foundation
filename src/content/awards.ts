import type { Award } from './types.ts';

/**
 * All 23 awards, in the order of hothurfoundation.com/awards (read on 2026-12-09). Titles
 * are verbatim apart from capitalising acronyms and proper nouns. `year` is set only where
 * the title states one. The page's 23 photos are not mapped to titles yet (see notes.ts).
 */
const titles = [
  'Economic Times Award For Social Upliftment',
  'Camera Nazionale Della Moda Italia Award',
  'Camera Nazionale Della Moda Italia Award',
  'Asian Arab Award 2019',
  'Womenpreneurs Award',
  'Asian Arab Award 2018',
  'Taomoda Award',
  'Society Achievers Awards',
  'Hello Hall Of Fame 2018 Humanitarian Of The Year',
  'FICCI FLO Bangalore Award',
  'Vogue Beauty Award 2018',
  'Community Service YFLO Delhi',
  'Smile Foundation For Woman Achiever Of The Year 2018',
  'Nirbhaya Bravery Award Of 2018',
  'Woman Achiever Of The Year Bangalore Club 2018',
  'Breast Cancer Awareness Pink Campaign Award 2018',
  'NashemanHeera Awards – Philanthropy Award 2018',
  'Society Achievers Award',
  'Asian Arab Chamber of Commerce – Philanthropy Award 2017',
  'Stardust Achievers Award – Humanitarian Endeavor 2017',
  'Global Achievers Foundation – For Social Service 2015',
  'Smile Foundation – Spreading Smiles 2013',
  'RITZ – Woman of Substance 2012',
] as const;

export function parseAwardYear(title: string): number | undefined {
  const match = /\b(19|20)\d{2}\b/.exec(title);
  return match ? Number(match[0]) : undefined;
}

export const awards: Award[] = titles.map((title) => {
  const year = parseAwardYear(title);
  return year === undefined ? { title } : { title, year };
});
