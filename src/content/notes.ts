/**
 * Open items that belong to a whole collection rather than one entry. Listed by
 * `pnpm content:audit` alongside the per-entry flags.
 */
export interface CollectionNote {
  collection: string;
  kind: 'todo' | 'placeholder' | 'needsVerification';
  note: string;
}

export const collectionNotes: CollectionNote[] = [
  {
    collection: 'causes',
    kind: 'needsVerification',
    note: 'Cause statistics: the legacy site names a source only for "1 in 3" (UN data report). The other figures show no source until the Foundation supplies the original ones (e.g. NCRB): add them as `source` in causes.ts.',
  },
  {
    collection: 'homepage',
    kind: 'needsVerification',
    note: '"Listen · Empower · Rebuild" (intro) and the Reach captions are new copy awaiting client approval.',
  },
  {
    collection: 'navigation',
    kind: 'needsVerification',
    note: 'Footer columns, legal links and route paths (src/content/navigation.ts) were written without master plan §5. Check them against it.',
  },
  {
    collection: 'all',
    kind: 'needsVerification',
    note: 'docs/HOTHUR_WEBSITE_MASTER_PLAN.md is missing. Content was taken from the live site on 2026-12-09 and checked against the brief only. Compare with §1 when the plan is added, especially the §1.10 typo list (fixes made so far are in docs/CONTENT_FIXES.md).',
  },
  {
    collection: 'causes',
    kind: 'needsVerification',
    note: 'Cause accents (saffron, violet, chakra, green, saffron-violet) were assigned without the §6.5 table. Check the mapping.',
  },
  {
    collection: 'press',
    kind: 'needsVerification',
    note: 'The Media page lists about 90 items; the 12 homepage headlines are the first 12 distinct headlines in page order. Confirm the selection against §1.6, and add publication names and links.',
  },
  {
    collection: 'awards',
    kind: 'todo',
    note: 'The /awards page has 23 photos (1605db_11030c5f… to 1605db_714c3657…). Map each to its award title and write alt text.',
  },
  {
    collection: 'programmes',
    kind: 'todo',
    note: 'Only #200–#193 are in the content layer. Migrate #1–#192 from /items-1-1 with the Programmes page.',
  },
  {
    collection: 'heroSlides',
    kind: 'todo',
    note: 'The legacy carousel has 13 slides; only 4 images were captured (1605db_9821…, 1605db_61c2…, 1605db_d01a…, 1605db_6b49…). Recover the rest from the full crawl.',
  },
];
