import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import HomePage from '@/app/(site)/page';
import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: () => {} }),
}));

/** The server HTML: what visitors get before, or without, JavaScript. */
async function serverHtml() {
  const container = document.createElement('div');
  container.innerHTML = renderToString(
    <SmoothScrollProvider>{await HomePage()}</SmoothScrollProvider>,
  );
  return container;
}

describe('HomePage (server HTML)', () => {
  it('has one h1, and the first hero slide with only its text', async () => {
    const html = await serverHtml();
    expect(html.querySelectorAll('h1')).toHaveLength(1);
    const headings = html.querySelectorAll('#hero h2');
    expect(headings).toHaveLength(1);
    expect(headings[0]?.textContent).toBe('Every Hand Lifts a Life');
  });

  it('marks the hero image as the LCP candidate for the preloader', async () => {
    const img = (await serverHtml()).querySelector('img[data-hero-first]');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('fetchpriority')).toBe('high');
    expect(img?.getAttribute('loading')).not.toBe('lazy');
    expect(img?.getAttribute('alt')).toBeTruthy();
  });

  it('has the final impact figures without animation', async () => {
    const counters = [...(await serverHtml()).querySelectorAll('#impact [data-counter] .sr-only')];
    expect(counters.map((c) => c.textContent)).toEqual(['730+', '10.5M+', 'Since 2011', '3']);
  });
});
