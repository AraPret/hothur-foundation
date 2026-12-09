import { cacheLife, cacheTag } from 'next/cache';

import {
  albums,
  araLumiere,
  awards,
  causes,
  heroSlides,
  initiatives,
  leaders,
  partners,
  press,
  programmes,
  siteSettings,
  testimonials,
} from '@/content';
import type {
  Album,
  AraLumiere,
  Award,
  Cause,
  HeroSlide,
  Initiative,
  Leader,
  Partner,
  PressItem,
  Programme,
  SiteSettings,
  Testimonial,
} from '@/content/types';
import { getSanityClient } from '@/lib/sanity/client';
import { isSanityConfigured } from '@/lib/sanity/env';
import * as q from '@/lib/sanity/queries';

/**
 * Content access for pages. Every function returns the same shapes whichever the source:
 * Sanity when NEXT_PUBLIC_SANITY_PROJECT_ID is set, otherwise the typed local files in
 * `src/content/`. Pages import from here, never from `src/content/` or Sanity directly.
 */

/** Cache tag for all CMS content. A Sanity webhook can call `revalidateTag('sanity')`. */
export const CONTENT_TAG = 'sanity';

/** GROQ returns `null` for empty fields; the content types use optional fields. */
export function stripNulls<T>(value: T): T {
  if (Array.isArray(value)) return value.map(stripNulls) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, v]) => v !== null)
        .map(([k, v]) => [k, stripNulls(v)]),
    ) as T;
  }
  return value;
}

async function fetchSanity<T>(query: string, params: Record<string, unknown> = {}): Promise<T> {
  'use cache';
  cacheLife('hours');
  cacheTag(CONTENT_TAG);
  const result = await getSanityClient().fetch<T>(query, params);
  return stripNulls(result);
}

/** Fetches a singleton, falling back to local content while the document is not created. */
async function singleton<T>(query: string, local: T): Promise<T> {
  return (await fetchSanity<T | null>(query)) ?? local;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return isSanityConfigured() ? singleton(q.siteSettingsQuery, siteSettings) : siteSettings;
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  if (!isSanityConfigured()) return heroSlides;
  const slides = await fetchSanity<Omit<HeroSlide, 'order'>[]>(q.heroSlidesQuery);
  // Order comes from drag-and-drop rank in the Studio; number it for the carousel.
  return slides.map((slide, i) => ({ ...slide, order: i + 1 }));
}

export async function getCauses(): Promise<Cause[]> {
  return isSanityConfigured() ? fetchSanity<Cause[]>(q.causesQuery) : causes;
}

export async function getInitiatives(): Promise<Initiative[]> {
  return isSanityConfigured() ? fetchSanity<Initiative[]>(q.initiativesQuery) : initiatives;
}

export async function getLeaders(): Promise<Leader[]> {
  return isSanityConfigured() ? fetchSanity<Leader[]>(q.leadersQuery) : leaders;
}

/** The `n` most recent programmes, newest first. */
export async function getLatestProgrammes(n = 8): Promise<Programme[]> {
  if (isSanityConfigured()) return fetchSanity<Programme[]>(q.latestProgrammesQuery, { limit: n });
  return [...programmes].sort((a, b) => b.number - a.number).slice(0, n);
}

export async function getAwards(): Promise<Award[]> {
  return isSanityConfigured() ? fetchSanity<Award[]>(q.awardsQuery) : awards;
}

export async function getPress(): Promise<PressItem[]> {
  return isSanityConfigured() ? fetchSanity<PressItem[]>(q.pressQuery) : press;
}

export async function getAlbums(): Promise<Album[]> {
  return isSanityConfigured() ? fetchSanity<Album[]>(q.albumsQuery) : albums;
}

export async function getPartners(): Promise<Partner[]> {
  return isSanityConfigured() ? fetchSanity<Partner[]>(q.partnersQuery) : partners;
}

export async function getAraLumiere(): Promise<AraLumiere> {
  return isSanityConfigured() ? singleton(q.araLumiereQuery, araLumiere) : araLumiere;
}

/** Only testimonials with recorded consent. Empty until real ones are collected. */
export async function getTestimonials(): Promise<Testimonial[]> {
  if (isSanityConfigured()) return fetchSanity<Testimonial[]>(q.testimonialsQuery);
  return testimonials.filter((t) => t.consent);
}
