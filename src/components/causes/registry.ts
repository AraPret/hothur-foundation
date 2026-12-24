import type { ComponentType } from 'react';

import type { AraLumiere, Cause, Initiative } from '@/content/types';

/** What a custom story gets: its cause, and related content fetched by the route. */
export interface CauseStoryProps {
  cause: Cause;
  araLumiere: AraLumiere;
  /** The Foundation's initiatives, for stories that name one (Domestic Violence). */
  initiatives: Initiative[];
}

/**
 * Custom "story" sections, by slug. A story replaces everything between the hero and the support
 * section, so it must render every paragraph and statistic of the cause itself, and start on a
 * light section and end on a dark one unless its `story` setting (registry-data.ts) says otherwise.
 * Causes without one get the default story (CauseStory + CauseStats). See docs/cause-pages.md.
 *
 * Each story is imported only when its own page is rendered, so one page's interactive parts (the
 * age line, the trap, the topic explorer…) are not shipped with the others.
 */
const CAUSE_STORIES: Partial<Record<Cause['slug'], () => Promise<ComponentType<CauseStoryProps>>>> =
  {
    'crime-against-women': () =>
      import('./stories/CrimeAgainstWomenStory').then((m) => m.CrimeAgainstWomenStory),
    'acid-attack': () => import('./stories/AcidAttackStory').then((m) => m.AcidAttackStory),
    'domestic-violence': () =>
      import('./stories/DomesticViolenceStory').then((m) => m.DomesticViolenceStory),
    trafficking: () => import('./stories/TraffickingStory').then((m) => m.TraffickingStory),
    'child-marriage': () =>
      import('./stories/ChildMarriageStory').then((m) => m.ChildMarriageStory),
  };

/** The cause's custom story, if it has one (loaded on demand). */
export async function loadCauseStory(
  slug: Cause['slug'],
): Promise<ComponentType<CauseStoryProps> | undefined> {
  return CAUSE_STORIES[slug]?.();
}
