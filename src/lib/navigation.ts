import { ROUTES } from '@/content/navigation';
import type { ContentImage, SocialLink } from '@/content/types';
import {
  getAlbums,
  getAwards,
  getCauses,
  getInitiatives,
  getLatestProgrammes,
  getPress,
  getSiteSettings,
} from '@/lib/content';

/*
 * Slim navigation data for the (client) header: only what the menus and the search index show,
 * so the full page copy never ships in the layout's payload.
 */

export interface NavCause {
  href: string;
  title: string;
  image: ContentImage;
  stat: string;
}

export interface NavInitiative {
  href: string;
  title: string;
  summary: string;
}

export interface SearchEntry {
  /** Unique across the index. */
  id: string;
  group: 'Causes' | 'Initiatives' | 'Programmes' | 'Awards' | 'Press';
  title: string;
  href: string;
  /** Secondary text (date, year, publication). */
  meta?: string;
  lang?: string;
}

export interface HeaderData {
  causes: NavCause[];
  initiatives: NavInitiative[];
  media: { label: string; href: string; count: number }[];
  search: SearchEntry[];
  phone?: { e164: string; display: string };
  email: string;
  socials: SocialLink[];
}

export async function getHeaderData(): Promise<HeaderData> {
  const [site, causes, initiatives, programmes, awards, press, albums] = await Promise.all([
    getSiteSettings(),
    getCauses(),
    getInitiatives(),
    getLatestProgrammes(8),
    getAwards(),
    getPress(),
    getAlbums(),
  ]);

  const search: SearchEntry[] = [
    ...causes.map((c) => ({
      id: `cause-${c.slug}`,
      group: 'Causes' as const,
      title: c.title,
      href: `${ROUTES.causes}/${c.slug}`,
    })),
    ...initiatives.map((i) => ({
      id: `initiative-${i.slug}`,
      group: 'Initiatives' as const,
      title: i.title,
      href: `/initiatives/${i.slug}`,
    })),
    ...programmes.map((p) => ({
      id: `programme-${p.number}`,
      group: 'Programmes' as const,
      title: p.title,
      href: `${ROUTES.programmes}/${p.slug}`,
      meta: p.dateLabel,
    })),
    // Some awards were won twice and share a title, so the id carries the index.
    ...awards.map((a, i) => ({
      id: `award-${i}`,
      group: 'Awards' as const,
      title: a.title,
      href: ROUTES.awards,
      meta: a.year?.toString(),
    })),
    ...press.map((p, i) => ({
      id: `press-${i}`,
      group: 'Press' as const,
      title: p.headline,
      href: ROUTES.press,
      meta: p.publication,
      lang: p.lang,
    })),
  ];

  const phone = site.phones[0];
  return {
    causes: causes.map((c) => ({
      href: `${ROUTES.causes}/${c.slug}`,
      title: c.title,
      image: c.image,
      stat: c.heroStat.display,
    })),
    initiatives: initiatives.map((i) => ({
      href: `/initiatives/${i.slug}`,
      title: i.title,
      summary: i.summary[0] ?? '',
    })),
    media: [
      { label: 'Awards', href: ROUTES.awards, count: awards.length },
      { label: 'Press', href: ROUTES.press, count: press.length },
      { label: 'Photo Albums', href: ROUTES.albums, count: albums.length },
    ],
    search,
    phone: phone && { e164: phone.e164, display: phone.display },
    email: site.email,
    socials: site.socials,
  };
}
