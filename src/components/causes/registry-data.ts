import type { Cause } from '@/content/types';

/**
 * Per-cause page settings that are about presentation, not content (content lives in
 * src/content/causes.ts and Sanity). Plain data, so server and client components can share it.
 */
interface CausePageSettings {
  /**
   * Whether the cause's image may be shown on the cause pages (hero and navigation tiles).
   * false = the image is a stand-in that does not suit the subject: the page gets the typographic
   * hero, and the navigation tiles the petal artwork.
   */
  photo: boolean;
  /**
   * How the hero shows the photograph (when `photo` allows it). `backdrop` (default) = full-bleed
   * behind the text; `portrait` = beside the text, uncropped and with nothing over it; `inset` = a
   * small photo (Trafficking's is 448 × 293px) in a sharp frame beside the text, never wider than
   * the file itself, over the dark line network; `frame` = a landscape photo shown whole, uncropped,
   * in a frame beside the text, never wider than the file, with a gentle reveal and a small parallax
   * that moves the frame (never the photo inside it, so nothing at its edges is ever cut off).
   */
  hero?: 'backdrop' | 'portrait' | 'inset' | 'frame';
  /**
   * Framing of a `backdrop` photo, as CSS object-positions. When set, phones (below lg) show the
   * photo across the top of the screen framed on `mobile`, with the text below it; desktops show
   * it full-bleed framed on `desktop`, shaded only in the lower-left corner where the text sits.
   * `reveal` lifts a navy veil off the photo slowly as the hero rises in, under a soft accent light.
   */
  heroPhoto?: { mobile: string; desktop: string; reveal?: boolean };
  /**
   * The story's first and last background (Seam colours), when it does not follow the default
   * light → … → dark. `CausePage` joins the hero and the support section to them.
   */
  story?: { starts: StoryEdge; ends: StoryEdge };
  /** A "Leave this page" link, fixed on screen (pages a person at risk may be reading). */
  quickExit?: boolean;
  /** Show the phone and email before the donate and volunteer buttons. */
  contactsFirst?: boolean;
}

/** Seam colours a story can start or end on. */
export type StoryEdge = 'light' | 'dark' | 'sunken' | 'elevated';

const SETTINGS: Record<Cause['slug'], CausePageSettings> = {
  // The only image is a stand-in from an awards event (see the cause's `note`).
  'crime-against-women': { photo: false },
  // A survivor's portrait, shown whole beside the text. Publishing consent is not recorded yet
  // (image.consent: false, listed by content:audit): set `photo: false` to take it down, and the
  // page falls back to the typographic hero and the petal navigation tile.
  'acid-attack': { photo: true, hero: 'portrait' },
  // Starts dark and enclosed and opens into the light: the story ends on its light "safe place",
  // straight into the support section, which lists the contacts first.
  'domestic-violence': {
    photo: true,
    // The eyes sit about a quarter of the way down, between 40% and 82% across; the dark side of
    // the photo is on the left. On desktops the photo is nudged right (past 100%) so the eyes clear
    // the text column; the gap it leaves on the left is under the navy shade.
    heroPhoto: { mobile: '70% 22%', desktop: 'calc(100% + min(18vw, 16rem)) 24%', reveal: true },
    story: { starts: 'sunken', ends: 'light' },
    quickExit: true,
    contactsFirst: true,
  },
  // The only photo is small (448 × 293px): framed at no more than its own size beside the large
  // type, never stretched. The story starts dark like the hero (the network tightens in the middle
  // of the page) and ends on its light "way out", straight into the support section.
  trafficking: { photo: true, hero: 'inset', story: { starts: 'dark', ends: 'light' } },
  // The photo (995 × 559px) is shown whole in a frame: her face is at the top edge and her hands
  // fill the middle, so it is never cropped. Publishing consent is not recorded (image.consent:
  // false, listed by content:audit): set `photo: false` to take it down, and the page falls back to
  // the typographic hero and the petal navigation tile. The story starts and ends light.
  'child-marriage': { photo: true, hero: 'frame', story: { starts: 'light', ends: 'light' } },
};

export const causeHasPhoto = (cause: Pick<Cause, 'slug'>) => SETTINGS[cause.slug]?.photo ?? false;

/** The hero layout for a cause: `typographic` when its photo may not be shown. */
export const causeHeroLayout = (
  cause: Pick<Cause, 'slug'>,
): 'backdrop' | 'portrait' | 'inset' | 'frame' | 'typographic' =>
  causeHasPhoto(cause) ? (SETTINGS[cause.slug]?.hero ?? 'backdrop') : 'typographic';

/** Framing and reveal for a backdrop photo, if the cause has its own (see `heroPhoto`). */
export const causeHeroPhoto = (cause: Pick<Cause, 'slug'>) => SETTINGS[cause.slug]?.heroPhoto;

/** The story's first and last background: light → dark unless the cause says otherwise. */
export const causeStoryEdges = (cause: Pick<Cause, 'slug'>) =>
  SETTINGS[cause.slug]?.story ?? { starts: 'light' as StoryEdge, ends: 'dark' as StoryEdge };

/** The page's safety and support options. */
export const causePageOptions = (cause: Pick<Cause, 'slug'>) => ({
  quickExit: SETTINGS[cause.slug]?.quickExit ?? false,
  contactsFirst: SETTINGS[cause.slug]?.contactsFirst ?? false,
});

/** The cause page's h1: `pageTitle` where it differs from the card title. */
export const causePageTitle = (cause: Pick<Cause, 'title' | 'pageTitle'>) =>
  cause.pageTitle ?? cause.title;

export const causeHref = (cause: Pick<Cause, 'slug'>) => `/causes/${cause.slug}`;
