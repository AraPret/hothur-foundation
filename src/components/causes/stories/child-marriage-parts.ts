import type { Cause, Stat } from '@/content/types';

import { isShare, phrasesIn, splitSentences, type Part } from './trafficking-parts';

/**
 * The age line (Child Marriage, #age-line): the range it covers and the legal minimum ages it
 * marks. The ages are the ones in the first sentence of the content's paragraph 2; the unit test
 * checks that the sentence still names each of them ("18 years for girls"), so they cannot drift.
 */
export const AGE_LINE = {
  min: 10,
  max: 25,
  minimums: [
    { who: 'girls', age: 18 },
    { who: 'boys', age: 21 },
  ],
} as const;

/** The age from which the flower is fully open: the highest legal minimum. */
export const FULL_AGE = Math.max(...AGE_LINE.minimums.map((m) => m.age));

/** Petals of the age line's flower. */
export const BLOOM_PETALS = 12;

/** Whether `age` meets each legal minimum, in the order of AGE_LINE.minimums. */
export const ageStatus = (age: number) =>
  AGE_LINE.minimums.map((m) => ({ ...m, meets: age >= m.age }));

/**
 * Petals open at `age`: none at the start of the line, one more about every year, all of them only
 * from FULL_AGE. Below it at least one petal is still closed.
 */
export function openPetals(age: number, count = BLOOM_PETALS): number {
  if (age >= FULL_AGE) return count;
  const share = (age - AGE_LINE.min) / (FULL_AGE - AGE_LINE.min);
  return Math.min(count - 1, Math.max(0, Math.round(share * count)));
}

/**
 * What a screen reader says for the slider (aria-valuetext): the age and where it stands against
 * both minimums, in one short phrase. "17 years: below the legal minimum for girls and for boys".
 */
export function ageValueText(age: number): string {
  const status = ageStatus(age);
  const met = status.filter((s) => s.meets).map((s) => s.who);
  const below = status.filter((s) => !s.meets).map((s) => s.who);
  const both = (who: readonly string[]) => who.map((w) => `for ${w}`).join(' and ');
  if (below.length === 0) return `${age} years: meets the legal minimum ${both(met)}`;
  if (met.length === 0) return `${age} years: below the legal minimum ${both(below)}`;
  return `${age} years: meets the legal minimum ${both(met)}, below it ${both(below)}`;
}

/** A statistic written as a fraction ("1/3"): its value is the numerator, its suffix "/3". */
export const fractionOf = (stat: Stat) => {
  const match = /^\/(\d+)$/.exec(stat.suffix ?? '');
  return match ? { numerator: stat.value, denominator: Number(match[1]) } : undefined;
};

/** One of the things a child loses, from the content's `emphasis`; `apart` = a harm, not a right. */
export interface Petal {
  word: string;
  apart: boolean;
}

/**
 * Splits the Child Marriage cause into the page's parts by structure, never by wording:
 *
 *   paragraph 1                 statement   the large opening statement, with its `emphasis` (#story)
 *   paragraph 2, sentence 1     law         beside the age line (#age-line)
 *   paragraph 2, the rest       loses       beside the petals (#loses); `petals` are the paragraph's
 *                                           `emphasis` in reading order, `setApart` ones marked
 *   paragraph 3, sentence 1     pattern     beside the repeating lines (#pattern)
 *   paragraph 3, the rest       work        the lines break into a flower; any later paragraph too
 *   statistics                  lead        the first count; `fractions` ("1/3") as a divided circle;
 *                                           `shares` (percentages) as 10 × 10 dot grids
 *
 * Each run keeps its sentences exactly as written. Whatever does not match still appears: a
 * paragraph that cannot be split stays whole in its first part.
 */
export function childMarriageParts(cause: Cause) {
  const paragraphs = cause.body.flatMap((section) =>
    section.paragraphs.map((text) => ({
      text,
      emphasis: section.emphasis ?? [],
      setApart: section.setApart ?? [],
    })),
  );
  const run = (of: number, sentences: string[]): Part | undefined => {
    if (sentences.length === 0) return undefined;
    const text = sentences.join(' ');
    return { text, of, emphasis: phrasesIn(text, paragraphs[of]?.emphasis ?? []) };
  };

  const [first, second, third] = paragraphs;
  const statement = first ? run(0, [first.text]) : undefined;

  const s2 = second ? splitSentences(second.text) : [];
  const law = run(1, s2.slice(0, 1));
  const loses = run(1, s2.slice(1));
  const petals: Petal[] = (loses?.emphasis ?? []).map((word) => ({
    word,
    apart: second?.setApart.includes(word) ?? false,
  }));

  const s3 = third ? splitSentences(third.text) : [];
  const pattern = run(2, s3.slice(0, 1));
  const work = [
    run(2, s3.slice(1)),
    ...paragraphs.slice(3).map((p, i) => run(i + 3, [p.text])),
  ].filter((part): part is Part => Boolean(part));

  const fractions = cause.stats.filter((s) => fractionOf(s));
  const shares = cause.stats.filter((s) => !fractionOf(s) && isShare(s));
  const counts = cause.stats.filter((s) => !fractionOf(s) && !isShare(s));
  const [lead, ...others] = counts;

  return { statement, law, loses, petals, pattern, work, lead, others, fractions, shares };
}
