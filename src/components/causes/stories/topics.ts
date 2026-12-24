import type { CauseSection } from '@/content/types';

/** A headed section of a cause, shown in the topic explorer. Plain data, server and client. */
export interface Topic extends CauseSection {
  heading: string;
  /** Anchor id of the topic's article. */
  id: string;
}

/** "Sexual Harassment" → "topic-sexual-harassment". */
export const topicId = (heading: string) =>
  `topic-${heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
