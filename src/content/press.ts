import type { PressItem } from './types.ts';

/**
 * Twelve press headlines for the homepage, taken in page order from
 * hothurfoundation.com/copy-of-awards ("Media"), read on 2026-12-09. Entries on that page
 * that are only a publication name ("News Paper", "Hello Magazine", "The Asian Age"…) and
 * repeats were skipped. Headlines are verbatim except for typing errors.
 *
 * The legacy page opens scans in a lightbox and has no outbound links, so `href` is unset.
 */
export const press: PressItem[] = [
  { headline: 'Understanding The Vicious World Of Acid Attacks And How To Help Survivors' },
  {
    headline:
      'This Woman’s Organisation Took Acid Attack Survivors’ Craftsmanship To Milan Fashion Week',
  },
  { headline: 'Kulsum Shadab Wahab distributes hygiene kits to the needy' },
  { headline: 'Now, Sonu Sood stands with women' },
  {
    headline: 'Sonu Sood joins hands with Kulsum Shadab Wahab to help victims of domestic violence',
  },
  {
    headline:
      'After Migrant Workers, Actor Sonu Sood Helps Domestic Abuse Victims And Daily Wagers',
  },
  { headline: 'Scars Will Not Stop Them: This is Fashion For Good' },
  { headline: 'Hello India Covid-19 Crusaders', publication: 'Hello! India' },
  {
    headline: 'Sonu Sood to help daily wage workers and domestic abuse victims',
    publication: 'Trending News in India',
  },
  { headline: 'India Archives', publication: 'Chime for Change' },
  {
    headline: '‘હોથુર ફાઉન્ડેશન’ સાથે મળીને સોનુ સૂદ કરશે મદદ',
    lang: 'gu',
    note: 'Gujarati: "Sonu Sood will help together with Hothur Foundation".',
  },
  { headline: 'Fashion for a Cause: Kulsum Shadab Wahab' },
];
