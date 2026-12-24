import type { Cause, Stat } from '@/content/types';

/**
 * Splits a paragraph into its sentences: after `.`, `!` or `?` and a space, before a capital, a
 * digit or an opening quote or bracket. The sentences joined with single spaces must give back the
 * paragraph exactly; if they would not (double spaces, unusual punctuation), the paragraph is kept
 * whole, so no word can be lost or changed.
 */
export function splitSentences(paragraph: string): string[] {
  const sentences = paragraph.split(/(?<=[.!?])\s+(?=[\p{Lu}\p{N}“"‘'(])/u);
  return sentences.join(' ') === paragraph ? sentences : [paragraph];
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Where `phrase` first appears in `text` as whole words ("war", not the "war" in "towards"). */
export function findPhrase(text: string, phrase: string, from = 0): number {
  if (!phrase) return -1;
  const match = new RegExp(`(?<![\\p{L}\\p{N}])${escape(phrase)}(?![\\p{L}\\p{N}])`, 'u').exec(
    text.slice(from),
  );
  return match ? from + match.index : -1;
}

/** The phrases that appear in `text` as whole words, in the order they appear there. */
export function phrasesIn(text: string, phrases: readonly string[]): string[] {
  return phrases
    .map((phrase) => ({ phrase, at: findPhrase(text, phrase) }))
    .filter(({ at }) => at !== -1)
    .sort((a, b) => a.at - b.at)
    .map(({ phrase }) => phrase);
}

/** A run of text cut at its phrases: plain strings and `{ phrase, index }` marks, in order. */
export type Piece = string | { phrase: string; index: number };

/** Cuts `text` at each of `phrases` (whole words, first appearance after the previous cut). */
export function cutAtPhrases(text: string, phrases: readonly string[]): Piece[] {
  const pieces: Piece[] = [];
  let at = 0;
  phrases.forEach((phrase, index) => {
    const i = findPhrase(text, phrase, at);
    if (i === -1) return;
    if (i > at) pieces.push(text.slice(at, i));
    pieces.push({ phrase, index });
    at = i + phrase.length;
  });
  if (at < text.length) pieces.push(text.slice(at));
  return pieces;
}

/** A run of sentences from one paragraph, with the paragraph's position in the body. */
export interface Part {
  /** The sentences, joined exactly as they stand in the paragraph. */
  text: string;
  /** Position of the paragraph in the body (all sections flattened), for `data-part-of`. */
  of: number;
  /** The paragraph's `emphasis` phrases that appear in this run, in reading order. */
  emphasis: string[];
}

/** "a percentage of victims": a share of 100, shown as a 10 × 10 grid of dots. */
export const isShare = (stat: Stat) => stat.suffix === '%' && stat.value > 0 && stat.value <= 100;

/**
 * Splits the Trafficking cause into the page's parts by structure, never by wording:
 *
 *   paragraph 1, sentences 1–2   opening    the large opening statement (#story)
 *   paragraph 1, next sentence   trap       the first later sentence with `emphasis` phrases: its
 *                                           last phrase, where the sentence ends, is the promise
 *                                           (`destination`); the phrases before it are the routes
 *   paragraph 1, the rest        control    plain text (#control)
 *   paragraph 2, sentence 1      why        its `emphasis` phrases are the connected points
 *   paragraph 2, the rest        wayOut     with any later paragraphs (#way-out)
 *   statistics                   lead       the first that is not a percentage
 *                                medium     the other counts
 *                                shares     percentages, as dot grids
 *
 * Each run keeps its sentences exactly as written; together the runs of a paragraph are the whole
 * paragraph, in order. Whatever does not match still appears: without a trap sentence, the rest of
 * paragraph 1 is `control`; a paragraph that cannot be split stays whole.
 */
export function traffickingParts(cause: Cause) {
  const paragraphs = cause.body.flatMap((section) =>
    section.paragraphs.map((text) => ({ text, emphasis: section.emphasis ?? [] })),
  );
  const run = (of: number, sentences: string[]): Part | undefined => {
    if (sentences.length === 0) return undefined;
    const text = sentences.join(' ');
    return { text, of, emphasis: phrasesIn(text, paragraphs[of]?.emphasis ?? []) };
  };

  const [first, second] = paragraphs;
  const s1 = first ? splitSentences(first.text) : [];
  const afterOpening = s1.slice(2);
  const t = afterOpening.findIndex((s) => phrasesIn(s, first?.emphasis ?? []).length > 1);
  // Sentences between the opening two and the trap (none in the current text) join the opening,
  // so nothing is skipped or moved out of order.
  const opening = run(0, [...s1.slice(0, 2), ...(t === -1 ? [] : afterOpening.slice(0, t))]);
  const trapRun = t === -1 ? undefined : run(0, [afterOpening[t]!]);
  const control = run(0, t === -1 ? afterOpening : afterOpening.slice(t + 1));

  let trap:
    (Part & { before: string; routes: string[]; destination: string; after: string }) | undefined;
  if (trapRun) {
    const destination = trapRun.emphasis.at(-1)!;
    const at = findPhrase(trapRun.text, destination);
    trap = {
      ...trapRun,
      before: trapRun.text.slice(0, at),
      routes: trapRun.emphasis.slice(0, -1),
      destination,
      after: trapRun.text.slice(at + destination.length),
    };
  }

  const s2 = second ? splitSentences(second.text) : [];
  const why = run(1, s2.slice(0, 1));
  const wayOut = [
    run(1, s2.slice(1)),
    ...paragraphs.slice(2).map((p, i) => run(i + 2, [p.text])),
  ].filter((part): part is Part => Boolean(part));

  const counts = cause.stats.filter((s) => !isShare(s));
  const [lead, ...medium] = counts;

  return {
    opening,
    trap,
    control,
    why,
    wayOut,
    lead,
    medium,
    shares: cause.stats.filter(isShare),
  };
}
