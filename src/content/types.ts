/**
 * Content model for the Hothur Foundation site.
 *
 * These shapes are the contract for both sources of content:
 * - the typed local files in `src/content/` (used when Sanity is not configured), and
 * - the Sanity GROQ queries in `src/lib/sanity/queries.ts`, which project documents into
 *   exactly these shapes.
 *
 * Open items are expressed in the data itself, so `pnpm content:audit` can list them:
 * - `placeholder: true`: stand-in content that must be replaced before launch.
 * - `needsVerification: true` with a `note`: the source is ambiguous or inconsistent.
 * - any string starting with `TODO`: missing content (see `todo()` below).
 * - `consent: false` on an image: a photo of people whose publishing consent is not recorded.
 */

/** Marker prefix for missing content. Never render a value that starts with it. */
export const TODO_PREFIX = 'TODO';

/** Builds a TODO marker string: `todo('helpline number')` → `'TODO: helpline number'`. */
export const todo = (what: string): string => `${TODO_PREFIX}: ${what}`;

export const isTodo = (value: unknown): boolean =>
  typeof value === 'string' && value.startsWith(TODO_PREFIX);

/** Flags shared by every document so open items can be audited. */
export interface ContentFlags {
  /** Stand-in content (usually an image or copy reused from elsewhere). */
  placeholder?: boolean;
  /** Facts that conflict between sources or could not be confirmed. */
  needsVerification?: boolean;
  /** Explains `placeholder` / `needsVerification`, or what is still to do. */
  note?: string;
}

/** Every image in the content layer. */
export interface ContentImage {
  src: string;
  /** Required. Describes the image for screen readers. */
  alt: string;
  width?: number;
  height?: number;
  /** Tiny blurred preview (data URL), added by src/lib/blur.ts. */
  blur?: string;
  /** Where to keep in frame when the image is cropped to fit (a CSS object-position). */
  focus?: string;
  /**
   * Publishing consent for identifiable people. `true` = recorded, `false` = people are
   * shown and consent is not yet recorded, `undefined` = no identifiable people (logos,
   * textures, stock imagery).
   */
  consent?: boolean;
}

export interface Cta {
  label: string;
  href: string;
}

/**
 * A headline number. `value` feeds the animated Counter; `display` is the static text
 * used where no counter runs (meta descriptions, schema.org, plain lists).
 */
export interface Stat {
  value: number;
  label: string;
  /** Longer explanation, e.g. a cause statistic's sentence. */
  description?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Number grouping. `plain` = no separators (years). */
  format?: 'indian' | 'international' | 'plain';
  display: string;
  /** Who published the figure, shown as a footnote. */
  source?: string;
}

export interface SocialLink {
  platform: 'instagram' | 'x' | 'facebook' | 'youtube';
  label: string;
  handle?: string;
  href: string;
}

export interface Office extends ContentFlags {
  id: string;
  name: string;
  /** The registered office is the legal address on certificates. */
  kind: 'registered' | 'regional';
  addressLines: string[];
  city: string;
  postalCode: string;
  district?: string;
  region: string;
  country: string;
  lat: number;
  lng: number;
}

export interface Registration extends ContentFlags {
  id: '12a' | '80g' | 'fcra' | 'darpan' | 'gst' | 'iec' | 'pan' | 'tan';
  label: string;
  /** The number itself. */
  value: string;
  /** Full certificate reference, where it differs from `value`. */
  reference?: string;
  issuer?: string;
  /** ISO date (YYYY-MM-DD). */
  date?: string;
  /** Other spellings seen in the source, kept for verification. */
  variants?: string[];
}

export interface Phone extends ContentFlags {
  label: string;
  /** E.164, for `tel:` links. */
  e164: string;
  display: string;
}

export interface Helpline extends ContentFlags {
  label: string;
  number: string;
  hours?: string;
}

export interface SiteSettings {
  name: string;
  legalName: string;
  founded: number;
  tagline: string;
  description: string;
  url: string;
  email: string;
  phones: Phone[];
  helplines: Helpline[];
  offices: Office[];
  socials: SocialLink[];
  registrations: Registration[];
  stats: Stat[];
}

export interface HeroSlide extends ContentFlags {
  id: string;
  order: number;
  eyebrow: string;
  headline: string;
  /** Must be a word that appears in `headline`; it is rendered in saffron. */
  highlightWord: string;
  subline: string;
  cta: Cta;
  image: ContentImage;
}

export type CauseAccent = 'saffron' | 'violet' | 'chakra' | 'green' | 'saffron-violet';

export interface Cause extends ContentFlags {
  slug:
    'crime-against-women' | 'acid-attack' | 'domestic-violence' | 'trafficking' | 'child-marriage';
  /** Homepage card title. */
  title: string;
  /** The cause page's h1, where it differs from the card title. Falls back to `title`. */
  pageTitle?: string;
  accent: CauseAccent;
  /** Homepage card text. */
  blurb: string;
  /** The single number shown on the homepage card. */
  heroStat: Stat;
  /** Every statistic on the cause page. */
  stats: Stat[];
  /** Cause page body, one string per paragraph. */
  body: CauseSection[];
  cta: Cta;
  image: ContentImage;
  /** The page this replaces on the legacy Wix site (for redirects). */
  legacyPath: string;
}

export interface CauseSection {
  heading?: string;
  paragraphs: string[];
  /**
   * Phrases to give quiet emphasis on the cause page. Each must appear word for word in one of
   * the paragraphs; the paragraph is rendered unchanged around it.
   */
  emphasis?: string[];
  /**
   * `emphasis` phrases the page shows apart from the others (Child Marriage: "under age labour" is
   * listed with the rights a child loses, but it is a harm, so its petal is drawn differently).
   * Each must also be in `emphasis`.
   */
  setApart?: string[];
}

export interface Initiative extends ContentFlags {
  slug: 'hothur-empowers' | 'hothur-nutrimeals' | 'hothur-warriors';
  /** Hashtag form, e.g. `#HothurEmpowers`. */
  title: string;
  /** Homepage card text, one string per paragraph. */
  summary: string[];
  stats: Stat[];
  /** The figure shown on the homepage card. */
  keyFigure?: string;
  cta: Cta;
  image: ContentImage;
  legacyPath: string;
}

export interface Programme extends ContentFlags {
  /** Running number used by the legacy site (#200 is the latest). */
  number: number;
  slug: string;
  title: string;
  category?: string;
  /** `YYYY-MM`. */
  date: string;
  /** Display form, e.g. `July 2025`. */
  dateLabel: string;
  images: ContentImage[];
  legacyPath: string;
}

export interface Leader extends ContentFlags {
  id: string;
  name: string;
  /** Role, e.g. `Founder Trustee`. */
  title: string;
  /** The italic line under the name on the legacy site. */
  subhead: string;
  bio: string[];
  /** Verbatim quote, or a TODO marker. Never paraphrase or invent. */
  quote?: string;
  quoteSource?: string;
  photo: ContentImage;
}

export interface Award extends ContentFlags {
  title: string;
  year?: number;
  image?: ContentImage;
}

export interface PressItem extends ContentFlags {
  headline: string;
  /** BCP 47 language tag when the headline is not in English, e.g. `gu`. */
  lang?: string;
  publication?: string;
  href?: string;
  image?: ContentImage;
}

export interface Album extends ContentFlags {
  slug: string;
  title: string;
  cover: ContentImage;
  legacyPath: string;
}

export interface Partner extends ContentFlags {
  name: string;
  href?: string;
  logo: ContentImage;
}

export interface Testimonial extends ContentFlags {
  quote: string;
  name: string;
  role?: string;
  photo?: ContentImage;
  /** Written permission to publish this testimonial. */
  consent: boolean;
}

export interface AraLumiere extends ContentFlags {
  name: string;
  intro: string;
  paragraphs: string[];
  href: string;
  image: ContentImage;
}
