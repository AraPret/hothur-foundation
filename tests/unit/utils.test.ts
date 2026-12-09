import { describe, expect, it } from 'vitest';

import { cn } from '@/lib/utils';

describe('cn', () => {
  it('merges conflicting tailwind classes', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('drops falsy values', () => {
    expect(cn('a', false, undefined, 'b')).toBe('a b');
  });
});

describe('cn with design-system utilities', () => {
  it('keeps a type-scale size alongside a colour', () => {
    expect(cn('text-h1', 'text-fg')).toBe('text-h1 text-fg');
  });

  it('lets a later type-scale size win', () => {
    expect(cn('text-h1', 'text-h2')).toBe('text-h2');
  });

  it('merges custom radii and shadows', () => {
    expect(cn('rounded-card', 'rounded-pill')).toBe('rounded-pill');
    expect(cn('shadow-sm', 'shadow-card')).toBe('shadow-card');
  });
});
