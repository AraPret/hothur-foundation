import { wix } from './media.ts';
import type { AraLumiere } from './types.ts';

/** Source: hothurfoundation.com/ara-lumiere, read on 2026-12-09. */
export const araLumiere: AraLumiere = {
  name: 'Ara Lumière',
  intro:
    'ARA LUMIERE is an initiative by Hothur Foundation to make a positive difference in the lives of acid attack survivors.',
  paragraphs: [
    'We believe in empowering women to help them increase their overall position, status and condition in all spheres of life.',
    'When women contribute equally along with men for the benefit of the society, the world would surely become a better place to live.',
    'Hothur Foundation aims at improving the social, economic and political strength of acid attack survivors to ensure equal rights and help them freely live their life with a sense of self-worth, respect and dignity.',
  ],
  href: 'https://www.aralumiere.com',
  image: wix(
    '1605db_e4719a15c0914f73b58dcef0a39e20bf~mv2.jpg',
    'White marble texture',
    [1600, 900],
  ),
  placeholder: true,
  note: 'The legacy image is a plain marble texture, not a photo of Ara Lumière. Replace with brand or product photography.',
};
