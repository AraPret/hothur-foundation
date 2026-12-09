import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Counter, formatCount } from '@/components/motion/Counter';
import { SectionHeading } from '@/components/ui/section-heading';
import { createResponsiveMotion, MOTION_QUERIES } from '@/lib/motion';

function stubMedia(matching: string[]) {
  window.matchMedia = vi.fn((query: string) => ({
    matches: matching.includes(query),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe('formatCount', () => {
  it('uses Indian digit grouping by default', () => {
    expect(formatCount(1234567)).toBe('12,34,567');
    expect(formatCount(1234567, { format: 'international' })).toBe('1,234,567');
    expect(formatCount(3.5, { decimals: 1 })).toBe('3.5');
  });
});

describe('Counter', () => {
  it('renders the final value for SEO and screen readers, digits hidden from AT', () => {
    stubMedia([MOTION_QUERIES.reduce]);
    const { container } = render(<Counter value={125000} prefix="₹" suffix="+" />);
    expect(screen.getByText('₹1,25,000+')).toHaveClass('sr-only');
    const visual = container.querySelector('[aria-hidden="true"]');
    expect(visual).toHaveTextContent('₹1,25,000+');
  });
});

describe('createResponsiveMotion', () => {
  it.each([
    ['desktop', [MOTION_QUERIES.isDesktop]],
    ['mobile', [MOTION_QUERIES.isMobile]],
    ['reduced', [MOTION_QUERIES.isDesktop, MOTION_QUERIES.reduce]],
  ])('runs only the %s branch', (expected, matching) => {
    stubMedia(matching);
    const calls: string[] = [];
    const mm = createResponsiveMotion(null, {
      desktop: () => void calls.push('desktop'),
      mobile: () => void calls.push('mobile'),
      reduced: () => void calls.push('reduced'),
    });
    expect(calls).toEqual([expected]);
    mm.revert();
  });
});

describe('SectionHeading animate', () => {
  it('keeps the same accessible heading when animated', () => {
    stubMedia([MOTION_QUERIES.isDesktop]);
    render(<SectionHeading animate title={['A tradition', 'of giving']} highlight="giving" />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveAccessibleName(
      /A tradition\s*of giving/,
    );
  });
});
