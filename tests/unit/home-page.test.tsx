import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import HomePage from '@/app/(site)/page';

describe('HomePage', () => {
  it('server-renders the first hero slide under the preloader', async () => {
    render(await HomePage());
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Every Hand Lifts a Life' }),
    ).toBeInTheDocument();
  });

  it('marks the hero image as the LCP candidate for the preloader', async () => {
    const { container } = render(await HomePage());
    const img = container.querySelector('img[data-hero-first]');
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute('fetchpriority', 'high');
    expect(img).not.toHaveAttribute('loading', 'lazy');
    expect(img?.getAttribute('alt')).toBeTruthy();
  });
});
