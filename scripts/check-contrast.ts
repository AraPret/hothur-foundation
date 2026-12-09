/**
 * WCAG 2.x contrast check for the design-system colour tokens.
 *
 * Reads the token values straight from src/styles/globals.css (the single source of truth), then
 * checks every text/background pair used on the site in both themes.
 *
 *   pnpm check:contrast
 *
 * Exits 1 if any REQUIRED pair is below 4.5:1 (WCAG AA, normal text). ADVISORY pairs only warn.
 *
 * Rule: #FF9933 (--brand-saffron, and --saffron-bright in light mode) must never be used for text
 * on light backgrounds (≈2.0:1). Use --saffron / text-saffron instead.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const AA_NORMAL = 4.5;
const CSS_PATH = resolve(import.meta.dirname, '../src/styles/globals.css');

type Mode = 'light' | 'dark';
type Tokens = Map<string, string>;

const css = readFileSync(CSS_PATH, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** Collect `--name: value;` declarations from every rule whose selector matches `test`. */
function collect(test: (selector: string) => boolean): Tokens {
  const tokens: Tokens = new Map();
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = match[1]?.trim() ?? '';
    const body = match[2] ?? '';
    if (!test(selector)) continue;
    for (const decl of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      if (decl[1] && decl[2]) tokens.set(decl[1], decl[2].trim());
    }
  }
  return tokens;
}

const brand = collect((s) => s === ':root');
const shared = collect((s) => s.includes('[data-theme]') && !s.includes('='));
const modes: Record<Mode, Tokens> = {
  light: collect((s) => /data-theme=['"]?light/.test(s)),
  dark: collect((s) => /data-theme=['"]?dark/.test(s)),
};

/** Resolve a token to a hex colour, following simple var(--x) references. */
function hex(mode: Mode, name: string, depth = 0): string {
  const raw = modes[mode].get(name) ?? shared.get(name) ?? brand.get(name);
  if (!raw) throw new Error(`Token ${name} not found for ${mode} mode in ${CSS_PATH}`);
  const ref = /^var\((--[\w-]+)\)$/.exec(raw);
  if (ref?.[1]) {
    if (depth > 5) throw new Error(`Token ${name} has a var() cycle`);
    return hex(mode, ref[1], depth + 1);
  }
  if (!/^#[0-9a-f]{6}$/i.test(raw))
    throw new Error(`Token ${name} = "${raw}" is not a #rrggbb colour`);
  return raw;
}

function luminance(color: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** [foreground token, background token] */
const REQUIRED: Array<[string, string]> = [
  ['--fg', '--bg'],
  ['--fg-muted', '--bg'],
  ['--saffron', '--bg'],
  ['--green', '--bg'],
  ['--chakra', '--bg'],
  ['--fg', '--bg-elevated'],
  ['--fg-muted', '--bg-elevated'],
  ['--primary-foreground', '--primary'],
  ['--danger', '--bg'],
];

const ADVISORY: Array<[string, string]> = [
  ['--saffron', '--bg-elevated'],
  ['--green', '--bg-elevated'],
  ['--chakra', '--bg-elevated'],
  ['--violet', '--bg'],
  ['--fg-muted', '--bg-sunken'],
  ['--saffron', '--bg-sunken'],
  ['--green', '--bg-sunken'],
];

let failures = 0;
let warnings = 0;

for (const mode of ['dark', 'light'] as const) {
  console.log(`\n${mode.toUpperCase()}`);
  for (const [list, required] of [
    [REQUIRED, true],
    [ADVISORY, false],
  ] as const) {
    for (const [fg, bg] of list) {
      const ratio = contrast(hex(mode, fg), hex(mode, bg));
      const ok = ratio >= AA_NORMAL;
      const status = ok ? 'pass' : required ? 'FAIL' : 'warn';
      if (!ok && required) failures++;
      else if (!ok) warnings++;
      console.log(
        `  ${status.padEnd(4)}  ${ratio.toFixed(2).padStart(5)}:1  ${fg} on ${bg}` +
          (required ? '' : '  (advisory)'),
      );
    }
  }
}

// Documented rule: bright saffron is never a text colour on light backgrounds.
const brightOnIvory = contrast(hex('light', '--brand-saffron'), hex('light', '--bg'));
console.log(
  `\nRule: #FF9933 text on light backgrounds is ${brightOnIvory.toFixed(2)}:1 — never use it for text there.`,
);

console.log(
  `\n${failures === 0 ? '✓' : '✗'} ${failures} required pair(s) below ${AA_NORMAL}:1, ${warnings} advisory warning(s).`,
);
process.exit(failures === 0 ? 0 : 1);
