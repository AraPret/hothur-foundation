import type { ContentImage, Leader } from './types.ts';

/**
 * A portrait supplied by the Foundation (assets/leaders/), prepared for the site by
 * scripts/prepare-leader-photos.ts. Sizes are of the prepared files.
 */
function portrait(
  id: string,
  alt: string,
  size: readonly [width: number, height: number],
  focus?: string,
): ContentImage {
  return {
    src: `/images/leaders/${id}.webp`,
    alt,
    width: size[0],
    height: size[1],
    consent: false,
    ...(focus ? { focus } : {}),
  };
}

/** Source: hothurfoundation.com/about, read on 2026-12-09. Portraits supplied 2026-12-17. */
export const leaders: Leader[] = [
  {
    id: 'hothur-abdul-wahab',
    name: 'Hothur Abdul Wahab',
    title: 'Founder Trustee',
    subhead: 'Philosophy Behind Philanthropy',
    bio: [
      'Mr. Hothur Abdul Wahab, Founder Trustee of the Hothur Foundation has always believed in equal opportunities for all sections of the society with regards to education, sanitation, infrastructure and development. He firmly believes it is the women who have the power to map our country and take it forward culturally, economically and socially.',
    ],
    photo: portrait(
      'hothur-abdul-wahab',
      'Hothur Abdul Wahab, Founder Trustee, seated at his desk in a pinstripe suit, signing papers',
      [474, 472],
      '50% 30%',
    ),
  },
  {
    id: 'hothur-shadab-wahab',
    name: 'Hothur Shadab Wahab',
    title: 'Managing Trustee',
    subhead: 'A Visionary',
    bio: [
      'Mr. Hothur Shadab Wahab has given a systematic corporate structure to the philanthropic activities of the Foundation and further promoted the humanitarian works aiding educational, vocational and infrastructural growth and development.',
    ],
    photo: portrait(
      'hothur-shadab-wahab',
      'Hothur Shadab Wahab, Managing Trustee, in a dark suit holding a newspaper',
      [486, 726],
      '50% 20%',
    ),
  },
  {
    id: 'kulsum-shadab-wahab',
    name: 'Kulsum Shadab Wahab',
    title: 'Executive Director',
    subhead: 'The Journey of Victory Over Violence',
    bio: [
      'She has brought diversification in the Foundation by advocating for women’s rights, supporting and rehabilitating acid attack victims, helping the underprivileged and putting in her committed efforts for the betterment of the differently abled.',
    ],
    quote:
      'Helping the differently abled and underprivileged is something that I always wanted to do.',
    quoteSource: 'https://www.hothurfoundation.com/about',
    needsVerification: true,
    note: 'Quote copied verbatim from /about on 2026-12-09 (it replaces the TODO_VERBATIM marker). Have the Foundation sign it off before launch.',
    photo: portrait(
      'kulsum-shadab-wahab',
      'Kulsum Shadab Wahab, Executive Director, seated in a pale pink dress with floral detailing',
      [466, 462],
      '72% 30%',
    ),
  },
];
