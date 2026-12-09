import { wix } from './media.ts';
import type { Leader } from './types.ts';

/** Source: hothurfoundation.com/about, read on 2026-12-09. */
export const leaders: Leader[] = [
  {
    id: 'hothur-abdul-wahab',
    name: 'Hothur Abdul Wahab',
    title: 'Founder Trustee',
    subhead: 'Philosophy Behind Philanthropy',
    bio: [
      'Mr. Hothur Abdul Wahab, Founder Trustee of the Hothur Foundation has always believed in equal opportunities for all sections of the society with regards to education, sanitation, infrastructure and development. He firmly believes it is the women who have the power to map our country and take it forward culturally, economically and socially.',
    ],
    photo: wix(
      '1605db_20bb7b98701a4389ab4a0fdb39264341~mv2.png',
      'Hothur Abdul Wahab, Founder Trustee, seated at his desk in a pinstripe suit, signing papers',
      [269, 267],
      false,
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
    photo: wix(
      '1605db_6c68e65ebc5c47bfa66363b33f9382b0~mv2.jpg',
      'Hothur Shadab Wahab, Managing Trustee, in a dark suit holding a newspaper',
      [535, 800],
      false,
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
    photo: wix(
      '1605db_ef9d1fc97ea044afa23b231707e2da7a~mv2.png',
      'Kulsum Shadab Wahab, Executive Director, seated in a pale pink dress with floral detailing',
      [263, 267],
      false,
    ),
  },
];
