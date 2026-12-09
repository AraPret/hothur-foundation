import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { duration, ease, stagger } from '@/lib/motion-tokens';

const css = readFileSync(resolve(__dirname, '../../src/styles/globals.css'), 'utf8');

describe('motion tokens', () => {
  it('keeps CSS durations in sync with the TS export', () => {
    for (const [name, seconds] of Object.entries(duration)) {
      expect(css).toContain(`--duration-${name}: ${Math.round(seconds * 1000)}ms;`);
    }
  });

  it('keeps CSS staggers in sync with the TS export', () => {
    for (const [name, seconds] of Object.entries(stagger)) {
      expect(css).toContain(`--stagger-${name}: ${Math.round(seconds * 1000)}ms;`);
    }
  });

  it('keeps CSS easings in sync with the TS export', () => {
    expect(css).toContain(`--ease-out-expo: cubic-bezier(${ease.easeOutExpo.join(', ')});`);
    expect(css).toContain(`--ease-in-out-quart: cubic-bezier(${ease.easeInOutQuart.join(', ')});`);
  });
});
