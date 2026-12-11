import { albums } from './albums.ts';
import { araLumiere } from './araLumiere.ts';
import { causes } from './causes.ts';
import { initiatives } from './initiatives.ts';
import { wix } from './media.ts';
import type { Cause, ContentImage, HeroSlide, Initiative } from './types.ts';

/**
 * The 13 homepage hero slides (master plan §6.1). Slides 1–3 use the images captured from
 * the legacy carousel. Slides 4–13 reuse cause, initiative and album images until the
 * original carousel images are recovered from the crawl. Sublines are taken from the
 * legacy copy.
 */

const cause = (slug: Cause['slug']): Cause => {
  const found = causes.find((c) => c.slug === slug);
  if (!found) throw new Error(`Unknown cause: ${slug}`);
  return found;
};

const initiative = (slug: Initiative['slug']): Initiative => {
  const found = initiatives.find((i) => i.slug === slug);
  if (!found) throw new Error(`Unknown initiative: ${slug}`);
  return found;
};

const standIn = (n: number) =>
  ({
    placeholder: true,
    note: `TODO: replace with original hero slide ${n} from crawl.`,
  }) as const;

const album = (slug: string): ContentImage => {
  const found = albums.find((a) => a.slug === slug);
  if (!found) throw new Error(`Unknown album: ${slug}`);
  return found.cover;
};

export const heroSlides: HeroSlide[] = [
  {
    id: 'every-hand',
    order: 1,
    eyebrow: 'Hothur Foundation · Since 2011',
    headline: 'Every Hand Lifts a Life',
    highlightWord: 'Lifts',
    subline:
      'Uplifting the economically backward and providing the challenged with educational, medical, maternity, psychological and matrimonial guidance and counselling.',
    cta: { label: 'Donate', href: '/get-involved/donate' },
    image: wix(
      '1605db_9821f368f4ab443bbf20ae9019f0fb25~mv2.jpg',
      'Schoolgirls in uniform receiving gifts from Hothur Foundation volunteers outside their school',
      [960, 720],
      false,
    ),
  },
  {
    id: 'tradition-of-giving',
    order: 2,
    eyebrow: 'Who we are',
    headline: 'A Tradition of Giving',
    highlightWord: 'Giving',
    subline:
      'Giving back has been a tradition conscientiously followed in the Hothur family even before its establishment in 2011.',
    cta: { label: 'Our Story', href: '/about' },
    image: wix(
      '1605db_61c2883b88fe4c348edc81b2ec1e8794~mv2.jpg',
      'A large group of women gathered in a garden behind a “Meer Foundation and Hothur Foundation” empowerment banner',
      [6720, 4480],
      false,
    ),
  },
  {
    id: 'scars-will-not-stop-them',
    order: 3,
    eyebrow: 'Acid attack',
    headline: 'Scars Will Not Stop Them',
    highlightWord: 'Stop',
    subline:
      'We hope to achieve victory over violence for these brave women who have been through unimaginable things in life.',
    cta: { label: cause('acid-attack').cta.label, href: cause('acid-attack').cta.href },
    image: wix(
      '1605db_d01a0889209145009575c2bca4f9f9ea~mv2.jpg',
      'Kulsum Shadab Wahab and guests handing out school shoes to young children, under a Hothur Charitable Trust banner',
      [1024, 676],
      false,
    ),
  },
  {
    id: 'no-one-sleeps-hungry',
    order: 4,
    eyebrow: '#HothurNutriMeals',
    headline: 'No One Sleeps Hungry',
    highlightWord: 'Hungry',
    subline:
      'We are providing meals with a high nutritional value, with a projected target of 2 lakh people.',
    cta: { label: 'Donate a Meal', href: initiative('hothur-nutrimeals').cta.href },
    image: initiative('hothur-nutrimeals').image,
    ...standIn(4),
  },
  {
    id: 'crime-against-women',
    order: 5,
    eyebrow: 'Our causes',
    headline: 'Crime Against Women',
    highlightWord: 'Women',
    subline: 'It is not okay to be exploited and you are not alone!',
    cta: cause('crime-against-women').cta,
    image: cause('crime-against-women').image,
    ...standIn(5),
  },
  {
    id: 'domestic-violence',
    order: 6,
    eyebrow: 'Our causes',
    headline: 'Domestic Violence',
    highlightWord: 'Violence',
    subline:
      'Domestic violence is not just physical abuse, it can be emotional, mental, psychological, verbal or any form of harassment.',
    cta: cause('domestic-violence').cta,
    image: cause('domestic-violence').image,
    ...standIn(6),
  },
  {
    id: 'trafficking',
    order: 7,
    eyebrow: 'Our causes',
    headline: 'Trafficking',
    highlightWord: 'Trafficking',
    subline: cause('trafficking').blurb,
    cta: cause('trafficking').cta,
    image: cause('trafficking').image,
    ...standIn(7),
  },
  {
    id: 'child-marriage',
    order: 8,
    eyebrow: 'Our causes',
    headline: 'Child Marriage',
    highlightWord: 'Marriage',
    subline:
      'Child marriage is a major violator of children’s rights, exposing them to the risk of violence and exploitation.',
    cta: cause('child-marriage').cta,
    image: cause('child-marriage').image,
    ...standIn(8),
  },
  {
    id: 'hothur-empowers',
    order: 9,
    eyebrow: 'Initiative',
    headline: '#HothurEmpowers',
    highlightWord: 'Empowers',
    subline:
      'We are helping these ‘survivors’ of violence and abuse, just by doing the most simple thing anyone possibly could—we are listening.',
    cta: initiative('hothur-empowers').cta,
    image: initiative('hothur-empowers').image,
    ...standIn(9),
  },
  {
    id: 'hothur-warriors',
    order: 10,
    eyebrow: 'Initiative',
    headline: '#HothurWarriors',
    highlightWord: 'Warriors',
    subline: 'It’s time to give back to the people who have risked their lives for us.',
    cta: initiative('hothur-warriors').cta,
    image: initiative('hothur-warriors').image,
    ...standIn(10),
  },
  {
    id: 'ara-lumiere',
    order: 11,
    eyebrow: 'Initiative',
    headline: 'Ara Lumière',
    highlightWord: 'Lumière',
    subline:
      'An initiative by Hothur Foundation to make a positive difference in the lives of acid attack survivors.',
    cta: { label: 'Discover Ara Lumière', href: '/ara-lumiere' },
    image: araLumiere.image,
    ...standIn(11),
  },
  {
    id: 'programmes',
    order: 12,
    eyebrow: 'Our programmes',
    headline: '730+ Programmes Since 2011',
    highlightWord: '730+',
    subline:
      'Hothur Foundation has provided aid and support in various projects from 2011 till now.',
    cta: { label: 'View Programmes', href: '/programmes' },
    image: album('food-grain-distribution'),
    ...standIn(12),
  },
  {
    id: 'recognised-worldwide',
    order: 13,
    eyebrow: 'Awards',
    headline: 'Recognised Worldwide',
    highlightWord: 'Worldwide',
    subline:
      'Honoured from Bengaluru to Milan for social upliftment, philanthropy and humanitarian work.',
    cta: { label: 'View Awards', href: '/media/awards' },
    image: wix(
      '1605db_11030c5fd8ce4b3da1e791aee5a30fa6~mv2.jpg',
      'A Hothur Foundation representative receiving a trophy on stage at the ET Excellence Awards',
      [1200, 799],
      false,
    ),
    ...standIn(13),
  },
];
