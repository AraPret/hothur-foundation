import { Seam } from '@/components/sections/Seam';
import type { ComponentType } from 'react';

import type { AraLumiere, Cause, Initiative, SiteSettings } from '@/content/types';

import { accentStyle } from './accent';
import { CauseHero } from './CauseHero';
import { CauseNav } from './CauseNav';
import { CauseProgress } from './CauseProgress';
import { CauseStats } from './CauseStats';
import { CauseStory } from './CauseStory';
import { CauseSupport } from './CauseSupport';
import { QuickExit } from './QuickExit';
import type { CauseStoryProps } from './registry';
import {
  causeHeroLayout,
  causeHeroPhoto,
  causePageOptions,
  causeStoryEdges,
  type StoryEdge,
} from './registry-data';

/**
 * The shared cause page (docs/cause-pages.md). Sections alternate dark and light:
 *
 *   hero (dark) · story (light … dark) · support (light) · more causes (dark) · footer
 *
 * The story is the cause's custom section (`Story`, from loadCauseStory() in registry.ts) or, by default, all of its text
 * (light) followed by all of its statistics (dark). A custom story may start and end on other
 * backgrounds (`story` in registry-data.ts): the seams around it follow. Pages a person at risk
 * may be reading get a "Leave this page" link (QuickExit), first in the tab order of the page.
 */
export function CausePage({
  cause,
  causes,
  site,
  araLumiere,
  initiatives,
  Story,
}: {
  cause: Cause;
  causes: Cause[];
  site: SiteSettings;
  /** Ara Lumière, for stories that link to it (Acid Attack). */
  araLumiere: AraLumiere;
  /** The initiatives, for stories that name one (Domestic Violence). */
  initiatives: Initiative[];
  /** The cause's custom story (loadCauseStory()); without one, the default text and figures. */
  Story?: ComponentType<CauseStoryProps>;
}) {
  const index = causes.findIndex((c) => c.slug === cause.slug);
  const edges: { starts: StoryEdge; ends: StoryEdge } = Story
    ? causeStoryEdges(cause)
    : { starts: 'light', ends: 'dark' };
  const { quickExit, contactsFirst } = causePageOptions(cause);

  return (
    <div
      data-cause-page={cause.slug}
      data-accent={cause.accent}
      style={accentStyle(cause.accent)}
      className="flex flex-1 flex-col"
    >
      {quickExit && <QuickExit />}
      <CauseProgress />
      <CauseHero
        cause={cause}
        number={index + 1}
        total={causes.length}
        layout={causeHeroLayout(cause)}
        photo={causeHeroPhoto(cause)}
        next="story"
      />
      {edges.starts !== 'dark' && <Seam from="dark" to={edges.starts} />}
      {Story ? (
        <Story cause={cause} araLumiere={araLumiere} initiatives={initiatives} />
      ) : (
        <>
          <CauseStory sections={cause.body} eyebrow="The issue" title="Why this matters" />
          <Seam from="light" to="dark" />
          <CauseStats stats={cause.stats} eyebrow="The numbers" title="What the figures show" />
        </>
      )}
      {edges.ends !== 'light' && <Seam from={edges.ends} to="light" />}
      <CauseSupport site={site} contactsFirst={contactsFirst} />
      <Seam from="light" to="dark" />
      <CauseNav causes={causes} slug={cause.slug} />
    </div>
  );
}
