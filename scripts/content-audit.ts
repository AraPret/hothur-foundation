/**
 * Lists every open content item in src/content before launch:
 * - TODO markers (in data or in comments)
 * - placeholder content
 * - facts that need verification
 * - photos of people with no recorded publishing consent
 *
 * Usage: pnpm content:audit            (report, always exits 0)
 *        pnpm content:audit --strict   (exits 1 while anything is open: use as a launch gate)
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { albums } from '../src/content/albums.ts';
import { araLumiere } from '../src/content/araLumiere.ts';
import { awards } from '../src/content/awards.ts';
import { causes } from '../src/content/causes.ts';
import { heroSlides } from '../src/content/heroSlides.ts';
import { initiatives } from '../src/content/initiatives.ts';
import { leaders } from '../src/content/leaders.ts';
import { collectionNotes } from '../src/content/notes.ts';
import { partners } from '../src/content/partners.ts';
import { press } from '../src/content/press.ts';
import { programmes } from '../src/content/programmes.ts';
import { siteSettings } from '../src/content/site.ts';
import { testimonials } from '../src/content/testimonials.ts';
import { isTodo } from '../src/content/types.ts';

type Kind = 'TODO' | 'PLACEHOLDER' | 'VERIFY' | 'CONSENT';

interface Row {
  kind: Kind;
  where: string;
  detail: string;
  /** Image URL, for CONSENT rows: one image may be reused in several places. */
  src?: string;
}

const CONTENT_DIR = join(import.meta.dirname, '..', 'src', 'content');

const collections: Record<string, unknown> = {
  siteSettings,
  heroSlides,
  causes,
  initiatives,
  leaders,
  programmes,
  awards,
  press,
  albums,
  partners,
  araLumiere,
  testimonials,
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** A readable name for an entry: its slug, id, title… */
function labelOf(value: Obj, fallback: string): string {
  for (const key of ['slug', 'id', 'number', 'name', 'title', 'headline', 'label']) {
    const v = value[key];
    if (key === 'number' && typeof v === 'number') return `#${v}`;
    if (key !== 'number' && typeof v === 'string' && !isTodo(v)) return v;
  }
  return fallback;
}

function walk(value: unknown, path: string, rows: Row[]): void {
  if (Array.isArray(value)) {
    value.forEach((item, i) =>
      walk(item, isObj(item) ? `${path} › ${labelOf(item, String(i))}` : `${path}[${i}]`, rows),
    );
    return;
  }
  if (!isObj(value)) {
    if (isTodo(value)) rows.push({ kind: 'TODO', where: path, detail: String(value) });
    return;
  }

  const note = typeof value.note === 'string' ? value.note : '';
  if (value.placeholder === true) rows.push({ kind: 'PLACEHOLDER', where: path, detail: note });
  if (value.needsVerification === true) rows.push({ kind: 'VERIFY', where: path, detail: note });
  if ('src' in value && 'alt' in value && value.consent === false) {
    rows.push({ kind: 'CONSENT', where: path, detail: String(value.alt), src: String(value.src) });
  }

  for (const [key, child] of Object.entries(value)) {
    if (key === 'note') continue; // already reported with its flag
    walk(child, `${path}.${key}`, rows);
  }
}

/** TODO comments in the source, so nothing outside the data is missed. */
function scanComments(): Row[] {
  const rows: Row[] = [];
  for (const file of readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.ts'))) {
    if (file === 'types.ts') continue; // defines the TODO helpers
    readFileSync(join(CONTENT_DIR, file), 'utf8')
      .split('\n')
      .forEach((line, i) => {
        const comment = /^\s*(?:\/\/|\*|\/\*\*?)\s*(TODO\b.*)$/.exec(line);
        if (comment?.[1])
          rows.push({ kind: 'TODO', where: `${file}:${i + 1}`, detail: comment[1] });
      });
  }
  return rows;
}

/**
 * Folds CONSENT rows into one line per entry (a programme gallery becomes one line) and
 * reports each image once, where it is first used.
 */
function foldConsent(rows: Row[]): Row[] {
  const out: Row[] = [];
  const consent = new Map<string, Row[]>();
  const seen = new Set<string>();
  for (const row of rows) {
    if (row.kind !== 'CONSENT') {
      out.push(row);
      continue;
    }
    if (row.src && seen.has(row.src)) continue;
    if (row.src) seen.add(row.src);
    const entry = row.where.replace(/\.(images|image|photo|cover|logo)( › .*)?$/, '');
    consent.set(entry, [...(consent.get(entry) ?? []), row]);
  }
  for (const [entry, group] of consent) {
    out.push({
      kind: 'CONSENT',
      where: entry,
      detail: group.length === 1 ? (group[0]?.detail ?? '') : `${group.length} photos of people`,
    });
  }
  return out;
}

const rows: Row[] = [];
for (const [name, value] of Object.entries(collections)) walk(value, name, rows);
if (testimonials.length === 0) {
  rows.push({
    kind: 'TODO',
    where: 'testimonials',
    detail: 'No testimonials yet: collect real ones with written consent.',
  });
}
for (const n of collectionNotes) {
  const kind: Kind =
    n.kind === 'todo' ? 'TODO' : n.kind === 'placeholder' ? 'PLACEHOLDER' : 'VERIFY';
  rows.push({ kind, where: `${n.collection} (collection)`, detail: n.note });
}
rows.push(...scanComments());

const ORDER: Kind[] = ['TODO', 'PLACEHOLDER', 'VERIFY', 'CONSENT'];
const report = foldConsent(rows).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));

const width = process.stdout.columns && process.stdout.columns > 80 ? process.stdout.columns : 160;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s.padEnd(n));
const whereWidth = Math.min(56, Math.max(...report.map((r) => r.where.length), 5));
const detailWidth = Math.max(30, width - whereWidth - 18);

console.log(`\nContent audit: ${report.length} open item(s)\n`);
console.log(`${'KIND'.padEnd(12)} ${'WHERE'.padEnd(whereWidth)}  DETAIL`);
console.log(
  `${'-'.repeat(12)} ${'-'.repeat(whereWidth)}  ${'-'.repeat(Math.min(detailWidth, 60))}`,
);
for (const r of report) {
  console.log(
    `${r.kind.padEnd(12)} ${clip(r.where, whereWidth)}  ${clip(r.detail, detailWidth).trimEnd()}`,
  );
}

const counts = ORDER.map((k) => `${k} ${report.filter((r) => r.kind === k).length}`).join(' · ');
console.log(`\n${counts}\n`);

if (process.argv.includes('--strict') && report.length > 0) process.exit(1);
