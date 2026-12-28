import type { ComponentType } from 'react';
import { renderToString } from 'react-dom/server';
import { prerender } from 'react-dom/static';
import { describe, expect, it, vi } from 'vitest';

import CauseRoute, {
  generateMetadata,
  generateStaticParams,
} from '@/app/(site)/causes/[slug]/page';
import sitemap from '@/app/sitemap';
import { CauseCard } from '@/components/cards/CauseCard';
import { neighbours } from '@/components/causes/CauseNav';
import { supportContacts } from '@/components/causes/CauseSupport';
import { withEmphasis } from '@/components/causes/paragraph';
import {
  AGE_LINE,
  ageStatus,
  ageValueText,
  childMarriageParts,
  openPetals,
} from '@/components/causes/stories/child-marriage-parts';
import {
  findPhrase,
  splitSentences,
  traffickingParts,
} from '@/components/causes/stories/trafficking-parts';
import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';
import { araLumiere, causes, siteSettings } from '@/content';
import { todo, type Cause } from '@/content/types';

vi.mock('next/navigation', () => ({
  usePathname: () => '/causes/crime-against-women',
  useRouter: () => ({ push: () => {} }),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

// next/dynamic sees jsdom's `window` and leaves the story's lazy parts to the browser (renders
// nothing). On the server it renders them; React.lazy does the same here, and prerender waits.
vi.mock('next/dynamic', async () => {
  const { lazy } = await import('react');
  return {
    default: <P extends object>(load: () => Promise<ComponentType<P>>) =>
      lazy(async () => ({ default: await load() })),
  };
});

const params = (slug: string) => ({ params: Promise.resolve({ slug }) }) as never;

/**
 * The server HTML of a cause page: what visitors get before, or without, JavaScript. `prerender`
 * waits for every lazy part (each story's interactive parts are loaded on demand), so this is the
 * complete page, never a loading fallback.
 */
async function serverHtml(slug: string) {
  const { prelude } = await prerender(
    <SmoothScrollProvider>{await CauseRoute(params(slug))}</SmoothScrollProvider>,
  );
  const container = document.createElement('div');
  container.innerHTML = await new Response(prelude).text();
  return container;
}

/** Text as read, with whitespace collapsed (markup such as <strong> must not change it). */
const text = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ');

describe('homepage cause cards', () => {
  it.each(causes.map((cause, i) => [cause.slug, cause, i] as const))(
    '%s: one link, its original label, stretched over the card, to the page that exists',
    async (slug, cause, i) => {
      const container = document.createElement('div');
      container.innerHTML = renderToString(<CauseCard cause={cause} number={i + 1} />);
      const links = container.querySelectorAll('a');
      expect(links).toHaveLength(1);
      const link = links[0]!;
      expect(link.getAttribute('href')).toBe(`/causes/${slug}`);
      expect(link.textContent).toContain(cause.cta.label);
      expect(link.className).toMatch(/after:inset-0/);
      // Any `scale` on the link (even 1) would shrink its ::after mid-click and lose the click.
      expect(link.className).toMatch(/active:scale-none/);
      expect(container.querySelector('article a')).toBe(link); // not wrapping the article
      expect(await generateStaticParams()).toContainEqual({ slug });
    },
  );
});

describe('cause route', () => {
  it('prerenders exactly the five causes', async () => {
    expect(await generateStaticParams()).toEqual(causes.map((c) => ({ slug: c.slug })));
  });

  it('is a 404 for any other slug', async () => {
    await expect(CauseRoute(params('not-a-cause'))).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('has a title, the blurb as description, a canonical URL and Open Graph', async () => {
    const meta = await generateMetadata(params('crime-against-women'));
    expect(meta).toMatchObject({
      title: 'Crimes Against Women',
      description: causes[0]!.blurb,
      alternates: { canonical: '/causes/crime-against-women' },
      openGraph: { type: 'article', url: '/causes/crime-against-women' },
    });
  });

  it('lists every cause page in the sitemap', async () => {
    const urls = (await sitemap()).map((entry) => new URL(entry.url).pathname);
    for (const cause of causes) expect(urls).toContain(`/causes/${cause.slug}`);
  });
});

describe.each(causes.map((cause, i) => [cause.slug, cause, i] as const))(
  '/causes/%s (server HTML)',
  (slug, cause: Cause, i) => {
    it('has one h1, the page title, and the number', async () => {
      const html = await serverHtml(slug);
      const h1 = html.querySelectorAll('h1');
      expect(h1).toHaveLength(1);
      expect(h1[0]?.textContent).toBe(cause.pageTitle ?? cause.title);
      expect(text(html.querySelector('#hero')!)).toContain(String(i + 1).padStart(2, '0'));
      expect(
        html.querySelector('#hero nav[aria-label="Breadcrumb"] a[href="/#causes"]'),
      ).not.toBeNull();
    });

    it('shows every paragraph, word for word, once', async () => {
      const html = await serverHtml(slug);
      const page = text(html);
      // Outside the hero, whose blurb may open with the same words as the first paragraph, and the
      // statistics, whose descriptions may repeat a sentence (Crimes Against Women's 52%).
      const body = html.cloneNode(true) as Element;
      body.querySelectorAll('#hero, [data-stat]').forEach((el) => el.remove());
      const story = text(body);
      let index = 0;
      for (const section of cause.body) {
        if (section.heading) expect(page).toContain(section.heading);
        for (const paragraph of section.paragraphs) {
          // A story may show a paragraph's sentences across sections (Trafficking): each run is
          // marked with the paragraph's position, and the runs, in page order, are the paragraph.
          const parts = [...html.querySelectorAll(`[data-part-of="${index++}"]`)];
          if (parts.length > 0) {
            expect(parts.map((el) => text(el).trim()).join(' ')).toBe(paragraph);
          } else {
            expect(page).toContain(paragraph);
          }
          for (const sentence of paragraph.split(/(?<=[.!?])\s+(?=[A-Z])/)) {
            expect(story.split(sentence).length - 1, sentence).toBe(1);
          }
        }
      }
    });

    it('shows every statistic: its figure, label and full description', async () => {
      const html = await serverHtml(slug);
      // A story may place its statistics in different sections: each one is marked `data-stat`.
      const items = [...html.querySelectorAll('[data-stat]')];
      // Counter groups digits (1000+ → 1,000+); the figure itself must be the content's.
      const plain = (v: string | null | undefined) => v?.replace(/(\d),(?=\d)/g, '$1');
      const figures = items.map((el) =>
        plain(el.querySelector('[data-counter] .sr-only')?.textContent),
      );
      expect(figures.toSorted()).toEqual(cause.stats.map((s) => s.display).toSorted());
      for (const stat of cause.stats) {
        const item = items.find(
          (el) => plain(el.querySelector('[data-counter] .sr-only')?.textContent) === stat.display,
        )!;
        expect(text(item)).toContain(stat.label);
        if (stat.description) expect(text(item)).toContain(stat.description);
      }
      // And the headline figure with its source, in the hero.
      const hero = text(html.querySelector('#hero')!);
      expect(hero).toContain(cause.heroStat.display);
      expect(hero).toContain(cause.heroStat.label);
      if (cause.heroStat.source) expect(hero).toContain(`Source: ${cause.heroStat.source}`);
    });

    it('closes with support and the previous and next causes, looping', async () => {
      const html = await serverHtml(slug);
      const { previous, next } = neighbours(causes, slug);
      const tiles = [...html.querySelectorAll('#more-causes a')].map((a) => a.getAttribute('href'));
      expect(tiles).toEqual([`/causes/${previous.cause.slug}`, `/causes/${next.cause.slug}`]);
      expect(html.querySelector('#support a[href="/get-involved/donate"]')).not.toBeNull();
      expect(html.querySelector('#support a[href="/volunteer"]')).not.toBeNull();
      expect(text(html)).not.toMatch(/TODO/);
    });
  },
);

describe('Crimes Against Women', () => {
  const cause = causes.find((c) => c.slug === 'crime-against-women')!;
  const [intro] = cause.body;
  const statement = intro!.paragraphs.at(-1)!;

  it('never shows the stand-in photo, here or in the other pages’ navigation', async () => {
    const file = cause.image.src.split('/').pop()!.split('~')[0]!;
    for (const c of causes) {
      expect((await serverHtml(c.slug)).innerHTML).not.toContain(file);
    }
  });

  it('gives the helpline sentence quiet emphasis, inside its unchanged paragraph', async () => {
    const html = await serverHtml(cause.slug);
    const strong = html.querySelectorAll('#story [data-emphasis]');
    expect([...strong].map((el) => el.textContent)).toEqual([
      'It is not okay to be exploited and you are not alone!',
    ]);
    expect(text(strong[0]!.closest('p')!)).toBe(intro!.paragraphs[1]);
  });

  it('shows the closing statement once, at the end, highlighted', async () => {
    const html = await serverHtml(cause.slug);
    expect(text(html).split(statement)).toHaveLength(2);
    expect(html.querySelector('#our-work [data-statement]')?.textContent).toBe(statement);
    expect(text(html.querySelector('#story')!)).not.toContain(statement);
  });

  it('has the 1 in 3 figure with a text equivalent', async () => {
    const figure = (await serverHtml(cause.slug)).querySelector('#story figure')!;
    expect(figure.querySelector('figcaption')?.textContent).toContain('1 in 3');
    expect(figure.querySelectorAll('[data-petal-shape]')).toHaveLength(3);
  });

  it('lists the three topics, each linked to its full text', async () => {
    const html = await serverHtml(cause.slug);
    const links = [...html.querySelectorAll('#topics nav a')];
    expect(links.map((a) => a.textContent)).toEqual(['01Dowry', '02Sexual Harassment', '03Rape']);
    for (const link of links) {
      const article = html.querySelector(link.getAttribute('href')!);
      expect(article?.tagName).toBe('ARTICLE');
      expect(article?.querySelector('h3')?.textContent).toBe(link.textContent?.replace(/^\d+/, ''));
    }
  });

  it('shows all five statistics', async () => {
    const figures = [
      ...(await serverHtml(cause.slug)).querySelectorAll('#stats [data-counter] .sr-only'),
    ].map((el) => el.textContent);
    expect(figures).toEqual(['30%', '27%', '44%', '52%', '71%']);
  });
});

describe('Acid Attack', () => {
  const cause = causes.find((c) => c.slug === 'acid-attack')!;
  const paragraphs = cause.body.flatMap((s) => s.paragraphs);
  const stat = (display: string) => cause.stats.find((s) => s.display === display)!;
  const figuresIn = (el: Element) =>
    [...el.querySelectorAll('[data-stat] [data-counter] .sr-only')].map((n) =>
      n.textContent?.replace(/(\d),(?=\d)/g, '$1'),
    );

  it('opens on the whole portrait beside the text, with nothing over it', async () => {
    const hero = (await serverHtml(cause.slug)).querySelector('#hero')!;
    const img = hero.querySelector('[data-hero-portrait] img')!;
    expect(img.getAttribute('alt')).toBe(cause.image.alt);
    expect(img.className).toMatch(/object-cover/); // in a frame of the photo's own proportions
    expect(img.className).not.toMatch(/brightness|scale|grayscale/);
    // No shade or text over the photo: its frame holds the image alone.
    expect(img.parentElement!.children).toHaveLength(1);
    // The consent flag stays in the content until it is recorded.
    expect(cause.image.consent).toBe(false);
  });

  it('still has a complete hero without the photo', async () => {
    const { CauseHero } = await import('@/components/causes/CauseHero');
    const container = document.createElement('div');
    container.innerHTML = renderToString(
      <SmoothScrollProvider>
        <CauseHero cause={cause} number={2} total={5} layout="typographic" next="story" />
      </SmoothScrollProvider>,
    );
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('h1')?.textContent).toBe(cause.title);
    expect(text(container)).toContain(cause.blurb);
    expect(text(container)).toContain(cause.heroStat.label);
  });

  it('highlights the causes inside the first paragraph, which stays unchanged', async () => {
    const story = (await serverHtml(cause.slug)).querySelector('#story')!;
    const marks = [...story.querySelectorAll('[data-emphasis]')];
    expect(marks.map((el) => el.textContent)).toEqual([
      'rejected marriage or sexual advances',
      'marital discord',
      'dowry',
      'sadistic pleasure',
      'a bump in the male ego',
    ]);
    expect(text(marks[0]!.closest('p')!)).toBe(paragraphs[0]);
    expect(story.querySelector('.cause-highlight')).not.toBeNull();
    // Not repeated as a list.
    expect(story.querySelectorAll('li')).toHaveLength(0);
  });

  it('draws 228 dots, one lit, hidden from screen readers, beside both statistics', async () => {
    const section = (await serverHtml(cause.slug)).querySelector('#conviction')!;
    expect(section.querySelector('h2')?.textContent).toBe('228 cases. One conviction.');
    const svg = section.querySelector('svg[data-conviction-grid]')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.querySelectorAll('[data-dot]')).toHaveLength(228);
    expect(svg.querySelectorAll('[data-dot-lit]')).toHaveLength(1);
    expect(svg.querySelectorAll('[data-dot-dim]')).toHaveLength(227);
    expect(section.querySelectorAll('[tabindex], svg a')).toHaveLength(0);
    expect(figuresIn(section)).toEqual(['228', '1']);
    expect(text(section)).toContain(stat('228').description!);
    expect(text(section)).toContain(stat('1').description!);
  });

  it('pairs the second paragraph with 1000+, and shows ₹25/ltr as its own panel', async () => {
    const section = (await serverHtml(cause.slug)).querySelector('#hidden-scale')!;
    expect(text(section)).toContain(paragraphs[1]);
    expect(figuresIn(section)).toEqual(['1000+', '₹25/ltr']);
    expect(text(section)).toContain(stat('₹25/ltr').description!);
    expect(section.querySelector('svg, img')).toBeNull(); // plain type, no illustration
  });

  it('flags the "no law" sentence for review without changing it', () => {
    expect(cause.needsVerification).toBe(true);
    expect(cause.note).toMatch(/no law has been passed/);
    expect(paragraphs[1]).toContain('no law has been passed');
  });

  it('shows recovery beside its line, then skin banking, then Ara Lumière', async () => {
    const html = await serverHtml(cause.slug);
    const recovery = html.querySelector('#recovery')!;
    expect(text(recovery)).toContain(paragraphs[2]);
    expect(recovery.querySelector('[data-line-fill]')).not.toBeNull();

    const skin = html.querySelector('#skin-banking')!;
    expect(skin.getAttribute('data-theme')).toBe('light');
    expect(skin.querySelector('h2')?.textContent).toBe('Skin banking and skin donation');
    expect(text(skin)).toContain(paragraphs[3]);
    expect(skin.querySelectorAll('[data-petal]')).toHaveLength(24);

    const ara = html.querySelector('#ara-lumiere')!;
    expect(ara.getAttribute('data-theme')).toBe('dark'); // the story ends on a dark section
    expect(ara.querySelector('h2')?.textContent).toBe(araLumiere.name);
    expect(text(ara)).toContain(araLumiere.intro);
    const links = ara.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute('href')).toBe('/ara-lumiere');
  });

  it('alternates light and dark from the story to the end', async () => {
    const html = await serverHtml(cause.slug);
    const order = [...html.querySelectorAll('section[id]')].map(
      (s) => `${s.id}:${s.getAttribute('data-theme')}`,
    );
    expect(order).toEqual([
      'hero:dark',
      'story:light',
      'conviction:dark',
      'hidden-scale:light',
      'recovery:dark',
      'skin-banking:light',
      'ara-lumiere:dark',
      'support:light',
      'more-causes:dark',
    ]);
  });
});

describe('Domestic Violence', () => {
  const cause = causes.find((c) => c.slug === 'domestic-violence')!;
  const paragraphs = cause.body.flatMap((s) => s.paragraphs);
  const [forms, , root, safe] = cause.body;
  const figuresIn = (el: Element) =>
    [...el.querySelectorAll('[data-stat] [data-counter] .sr-only')].map((n) => n.textContent);

  it('keeps all seven paragraphs, in order, across its four sections', () => {
    expect(paragraphs).toHaveLength(7);
    expect(cause.body.map((s) => s.paragraphs.length)).toEqual([1, 3, 2, 1]);
    // Every emphasis phrase is in its own section's text.
    for (const section of cause.body) {
      for (const phrase of section.emphasis ?? []) {
        expect(section.paragraphs.some((p) => p.includes(phrase))).toBe(true);
      }
    }
  });

  it('frames the photo separately for phones and desktops, under a veil that lifts', async () => {
    const hero = (await serverHtml(cause.slug)).querySelector('#hero')!;
    expect(hero.hasAttribute('data-hero-framed')).toBe(true);
    const img = hero.querySelector('[data-hero-photo] img') as HTMLImageElement;
    expect(img.className).toMatch(/object-\[var\(--focus-m\)\]/);
    expect(img.className).toMatch(/xl:object-\[var\(--focus-d\)\]/);
    expect(img.style.getPropertyValue('--focus-m')).not.toBe('');
    expect(img.style.getPropertyValue('--focus-d')).not.toBe('');
    // The veil's server state is lifted (opacity-0): the photo shows without JavaScript.
    expect(hero.querySelector('[data-hero-veil]')?.className).toMatch(/opacity-0/);
    expect(hero.querySelector('[data-hero-light]')).not.toBeNull();
    // Text over the photo never: the hero's text is outside the photo's frame.
    expect(hero.querySelector('[data-hero-photo] h1, [data-hero-photo] p')).toBeNull();
  });

  it('offers "Leave this page" to a neutral site, first in the page, on this page only', async () => {
    const html = await serverHtml(cause.slug);
    const exit = html.querySelector('[data-cause-page] a')!;
    expect(exit.hasAttribute('data-quick-exit')).toBe(true);
    expect(exit.textContent).toBe('Leave this page');
    expect(exit.getAttribute('href')).toBe('https://www.google.com');
    expect(exit.getAttribute('rel')).toBe('noreferrer');
    expect(text(html)).not.toMatch(/clear(s|ed)? (your |the )?(browser )?history/i);
    for (const other of causes.filter((c) => c.slug !== cause.slug)) {
      expect((await serverHtml(other.slug)).querySelector('[data-quick-exit]')).toBeNull();
    }
  });

  it('starts dark and enclosed and opens into the light', async () => {
    const html = await serverHtml(cause.slug);
    const order = [...html.querySelectorAll('section[id]')].map(
      (s) => `${s.id}:${s.getAttribute('data-section-theme')}`,
    );
    expect(order).toEqual([
      'hero:dark',
      'story:sunken',
      'hidden:sunken',
      'numbers:dark',
      'root:dark',
      'safe-place:light',
      'support:light',
      'more-causes:dark',
    ]);
    expect(html.querySelector('#root')?.className).toMatch(/bg-elevated/);
  });

  it('sets the first paragraph beside its own words, which match the paragraph', async () => {
    const story = (await serverHtml(cause.slug)).querySelector('#story')!;
    expect(story.querySelector('h2')?.textContent).toBe('Not just physical abuse');
    const p = story.querySelector('[data-forms-paragraph]')!;
    expect(text(p)).toBe(paragraphs[0]);
    const words = [...story.querySelectorAll('[data-forms-word]')].map((el) => el.textContent);
    expect(words).toEqual(forms!.emphasis);
    expect([...p.querySelectorAll('[data-emphasis]')].map((el) => el.textContent)).toEqual(
      forms!.emphasis,
    );
    // No definitions, and no tab stops until the script finds a desktop.
    expect(story.querySelectorAll('[data-forms-word] *:not(span)')).toHaveLength(0);
    expect(story.querySelectorAll('[tabindex]')).toHaveLength(0);
  });

  it('shows why it stays hidden, each paragraph between two lines', async () => {
    const section = (await serverHtml(cause.slug)).querySelector('#hidden')!;
    expect(text(section)).toContain(paragraphs[1]);
    expect(text(section)).toContain(paragraphs[2]);
    expect(section.querySelectorAll('[data-line="top"]')).toHaveLength(2);
    expect(section.querySelectorAll('[data-line="bottom"]')).toHaveLength(2);
  });

  it('shows the figures: 92% counts, every third as three petals, 14% as a ring', async () => {
    const section = (await serverHtml(cause.slug)).querySelector('#numbers')!;
    expect(text(section)).toContain(paragraphs[3]);
    expect(figuresIn(section)).toEqual(['92%', '3rd', '14%']);
    for (const stat of cause.stats) expect(text(section)).toContain(stat.description!);
    const petals = section.querySelectorAll('[data-petal-shape]');
    expect(petals).toHaveLength(3);
    expect(petals[2]!.querySelector('[data-petal-lit]')).not.toBeNull();
    expect(petals[0]!.querySelector('[data-petal-lit]')).toBeNull();
    const ring = section.querySelector('[data-ring-fill]')!;
    expect(ring.getAttribute('stroke-dasharray')).toBe('14 100');
    expect(ring.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('shows changing it at the root as two panels, emphasis inside the sentences', async () => {
    const section = (await serverHtml(cause.slug)).querySelector('#root')!;
    const panels = section.querySelectorAll('ol > li');
    expect(panels).toHaveLength(2);
    expect(text(panels[0]!.querySelector('p')!)).toBe(paragraphs[4]);
    expect(text(panels[1]!.querySelector('p')!)).toBe(paragraphs[5]);
    expect([...section.querySelectorAll('[data-emphasis]')].map((el) => el.textContent)).toEqual(
      root!.emphasis,
    );
  });

  it('ends on a safe place: the shelter, its four markers and #HothurEmpowers linked', async () => {
    const section = (await serverHtml(cause.slug)).querySelector('#safe-place')!;
    expect(section.getAttribute('data-theme')).toBe('light');
    const link = section.querySelector('p a')!;
    expect(text(link.closest('p')!)).toBe(paragraphs[6]);
    expect(link.textContent).toBe('#HothurEmpowers');
    expect(link.getAttribute('href')).toBe('/#initiatives');
    const markers = section.querySelectorAll('[data-shelter-marker]');
    expect([...markers].map((el) => el.textContent)).toEqual(safe!.emphasis);
    expect(markers[0]!.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(section.querySelectorAll('[data-shelter-line]')).toHaveLength(2);
    expect(section.querySelectorAll('[data-shelter-hand]')).toHaveLength(2);
  });

  it('lists the phone and email before the donate button', async () => {
    const links = [...(await serverHtml(cause.slug)).querySelectorAll('#support a')].map((a) =>
      a.getAttribute('href'),
    );
    const donate = links.indexOf('/get-involved/donate');
    expect(links.findIndex((h) => h?.startsWith('tel:'))).toBeLessThan(donate);
    expect(links.findIndex((h) => h?.startsWith('mailto:'))).toBeLessThan(donate);
    // Other pages keep the buttons first.
    const acid = [...(await serverHtml('acid-attack')).querySelectorAll('#support a')].map((a) =>
      a.getAttribute('href'),
    );
    expect(acid[0]).toBe('/get-involved/donate');
  });
});

describe('Trafficking', () => {
  const cause = causes.find((c) => c.slug === 'trafficking')!;
  const [first, second] = cause.body.flatMap((s) => s.paragraphs) as [string, string];
  const s1 = splitSentences(first);
  const s2 = splitSentences(second);
  const figuresIn = (el: Element) =>
    [...el.querySelectorAll('[data-stat] [data-counter] .sr-only')].map((n) =>
      n.textContent?.replace(/(\d),(?=\d)/g, '$1'),
    );

  it('keeps both paragraphs whole and in order, one per section, emphasis in its own text', () => {
    expect(cause.body.map((s) => s.paragraphs.length)).toEqual([1, 1]);
    expect(s1).toHaveLength(4);
    expect(s2).toHaveLength(2);
    expect(s1.join(' ')).toBe(first);
    expect(s2.join(' ')).toBe(second);
    for (const section of cause.body) {
      for (const phrase of section.emphasis ?? []) {
        expect(findPhrase(section.paragraphs[0]!, phrase), phrase).not.toBe(-1);
      }
    }
  });

  it('flags the 71% / 80% difference for content:audit, keeping both figures', () => {
    expect(cause.needsVerification).toBe(true);
    expect(cause.note).toMatch(/80%/);
    expect(cause.note).toMatch(/71%/);
    expect(cause.stats.find((s) => s.display === '80%')?.description).toBe(
      'More than 80% of trafficking victims are female.',
    );
    const caw = causes.find((c) => c.slug === 'crime-against-women')!;
    expect(caw.stats.some((s) => s.display === '71%')).toBe(true);
  });

  it('splits by structure: whole words only, and a paragraph it cannot split stays whole', () => {
    // "war" is a condition; the "war" inside "towards" in the next sentence is not.
    const { why, wayOut } = traffickingParts(cause);
    expect(why?.emphasis).toEqual([
      'political tensions',
      'religious oppression',
      'natural disasters',
      'poverty',
      'war',
      'globalisation',
    ]);
    expect(wayOut[0]?.emphasis).toEqual([
      'safe and stable employment opportunities',
      'educating them',
    ]);
    expect(splitSentences('One.  Two.')).toEqual(['One.  Two.']);
    // Without emphasis there is no trap: the rest of paragraph 1 is still shown, as plain text.
    const plain = { ...cause, body: cause.body.map((s) => ({ ...s, emphasis: [] })) };
    const parts = traffickingParts(plain);
    expect(parts.trap).toBeUndefined();
    expect([parts.opening?.text, parts.control?.text].join(' ')).toBe(first);
  });

  it('opens on the small photo in a frame no wider than the file, over the line network', async () => {
    const hero = (await serverHtml(cause.slug)).querySelector('#hero')!;
    const img = hero.querySelector('[data-hero-inset] img')!;
    expect(img.getAttribute('alt')).toBe(cause.image.alt);
    expect(img.getAttribute('width')).toBe('448');
    expect(img.getAttribute('height')).toBe('293');
    expect(img.getAttribute('sizes')).toMatch(/448px/);
    const frame = img.parentElement!.parentElement as HTMLElement;
    expect(frame.style.getPropertyValue('--inset-w')).toBe('448px');
    expect(frame.className).toMatch(/lg:max-w-\[var\(--inset-w\)\]/);
    // Nothing over the photo, and the network is decorative.
    expect(img.parentElement!.children).toHaveLength(1);
    const network = hero.querySelector('svg[data-line-network]')!;
    expect(network.closest('[aria-hidden="true"]')).not.toBeNull();
    const lines = network.querySelectorAll('[data-network-line]');
    const onPhones = [...lines].filter((l) => !l.getAttribute('class')?.includes('max-lg:hidden'));
    expect(onPhones.length).toBeLessThan(lines.length / 2);
    expect(text(hero)).toContain('80%');
    expect(text(hero)).not.toContain('Source:'); // the legacy page names none
  });

  it('starts dark, tightens through the middle and ends in the light', async () => {
    const html = await serverHtml(cause.slug);
    const order = [...html.querySelectorAll('section[id]')].map(
      (s) => `${s.id}:${s.getAttribute('data-section-theme')}`,
    );
    expect(order).toEqual([
      'hero:dark',
      'story:dark',
      'trap:dark',
      'control:sunken',
      'why:dark',
      'numbers:dark',
      'way-out:light',
      'support:light',
      'more-causes:dark',
    ]);
  });

  it('shows the first paragraph across three sections, in order, each sentence once', async () => {
    const html = await serverHtml(cause.slug);
    const runs = [...html.querySelectorAll('[data-part-of="0"]')];
    expect(runs.map((el) => el.closest('section')?.id)).toEqual(['story', 'trap', 'control']);
    expect(runs.map((el) => text(el).trim())).toEqual([s1.slice(0, 2).join(' '), s1[2], s1[3]]);
    const second = [...html.querySelectorAll('[data-part-of="1"]')];
    expect(second.map((el) => el.closest('section')?.id)).toEqual(['why', 'way-out']);
    expect(second.map((el) => text(el).trim())).toEqual(s2);
  });

  it('emphasises "modern slavery" and "10 lakh cases reported each year" in the opening', async () => {
    const story = (await serverHtml(cause.slug)).querySelector('#story')!;
    expect([...story.querySelectorAll('[data-emphasis]')].map((el) => el.textContent)).toEqual([
      'modern slavery',
      '10 lakh cases reported each year',
    ]);
    expect(story.querySelector('.cause-highlight')).not.toBeNull();
  });

  it('marks the three routes and sets the promise apart, inside the one sentence', async () => {
    const trap = (await serverHtml(cause.slug)).querySelector('#trap')!;
    const p = trap.querySelector('p[data-trap-sentence]')!;
    expect(text(p)).toBe(s1[2]);
    expect([...p.querySelectorAll('[data-route]')].map((el) => el.textContent)).toEqual([
      'the internet',
      'local contacts',
      'faulty employment agencies',
    ]);
    expect(p.querySelector('[data-destination-text]')?.textContent).toBe(
      'an opportunity to escape from their poor living conditions',
    );
    // The final state: the warm light has cooled. Every line is decorative.
    expect(p.querySelector('[data-glow="warm"]')?.className).toMatch(/opacity-0/);
    expect(p.querySelectorAll('[data-connector-line]')).toHaveLength(3);
    for (const svg of trap.querySelectorAll('svg')) {
      expect(svg.closest('[aria-hidden="true"]')).not.toBeNull();
    }
    expect(trap.querySelectorAll('[tabindex], button')).toHaveLength(0);
  });

  it('leaves how victims are controlled plain and still', async () => {
    const control = (await serverHtml(cause.slug)).querySelector('#control')!;
    expect(control.querySelector('h2')?.textContent).toBe('How victims are controlled');
    expect(text(control.querySelector('p[data-part-of]')!)).toBe(s1[3]);
    // No art, no emphasis, no list or cards, no motion.
    expect(
      control.querySelectorAll('svg, img, strong, li, [data-reveal], [data-animate]'),
    ).toHaveLength(0);
  });

  it('places the six conditions around the sentence; buttons only once they do something', async () => {
    const why = (await serverHtml(cause.slug)).querySelector('#why')!;
    expect(text(why.querySelector('p[data-why-sentence]')!)).toBe(s2[0]);
    const words = [...why.querySelectorAll('[data-why-word]')].map((el) => el.textContent);
    const points = [...why.querySelectorAll('[data-why-point]')].map((el) => el.textContent);
    expect(words).toEqual(traffickingParts(cause).why!.emphasis);
    expect(points).toEqual(words);
    // Server HTML: plain labels, hidden from screen readers (the sentence says it all).
    expect(why.querySelectorAll('button, [tabindex]')).toHaveLength(0);
    expect(why.querySelector('[data-why-point]')!.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('varies the numbers: 10 lakh leads, two panels, two 10 × 10 dot grids with text', async () => {
    const numbers = (await serverHtml(cause.slug)).querySelector('#numbers')!;
    expect(figuresIn(numbers)).toEqual(['10 lakh', '1000+', '220', '80%', '50%']);
    for (const stat of cause.stats) expect(text(numbers)).toContain(stat.description!);
    const grids = numbers.querySelectorAll('svg[data-conviction-grid]');
    expect(grids).toHaveLength(2);
    expect([...grids].map((g) => g.querySelectorAll('[data-dot]').length)).toEqual([100, 100]);
    expect([...grids].map((g) => g.querySelectorAll('[data-dot-lit]').length)).toEqual([80, 50]);
    expect([...grids].map((g) => g.getAttribute('viewBox'))).toEqual([
      '0 0 100 100',
      '0 0 100 100',
    ]);
    const captions = [...numbers.querySelectorAll('figcaption')].map((f) => f.textContent);
    expect(captions).toEqual(['80 of 100 dots lit', '50 of 100 dots lit']);
  });

  it('ends on the way out, in the light, its two phrases emphasised, petals open', async () => {
    const out = (await serverHtml(cause.slug)).querySelector('#way-out')!;
    expect(out.getAttribute('data-theme')).toBe('light');
    expect(out.querySelector('h2')?.textContent).toBe('The way out');
    expect(text(out.querySelector('p[data-part-of]')!)).toBe(s2[1]);
    expect([...out.querySelectorAll('[data-emphasis]')].map((el) => el.textContent)).toEqual([
      'safe and stable employment opportunities',
      'educating them',
    ]);
    const petals = out.querySelector('svg[data-open-petals]')!;
    expect(petals.getAttribute('aria-hidden')).toBe('true');
    expect(petals.querySelectorAll('[data-open-petal]')).toHaveLength(12);
  });
});

describe('Child Marriage', () => {
  const cause = causes.find((c) => c.slug === 'child-marriage')!;
  const [p1, p2, p3] = cause.body.flatMap((s) => s.paragraphs) as [string, string, string];
  const s2 = splitSentences(p2);
  const s3 = splitSentences(p3);
  const figuresIn = (el: Element) =>
    [...el.querySelectorAll('[data-stat] [data-counter] .sr-only')].map((n) => n.textContent);

  it('keeps the three paragraphs whole, one per section, emphasis in its own text', () => {
    expect(cause.body.map((s) => s.paragraphs.length)).toEqual([1, 1, 1]);
    expect(s2).toHaveLength(3);
    expect(s3).toHaveLength(2);
    for (const section of cause.body) {
      for (const phrase of section.emphasis ?? []) {
        expect(
          section.paragraphs.some((p) => p.includes(phrase)),
          phrase,
        ).toBe(true);
      }
      for (const phrase of section.setApart ?? []) {
        expect(section.emphasis ?? []).toContain(phrase);
      }
    }
  });

  it('flags "the largest number of brides" for content:audit without changing it', () => {
    expect(cause.needsVerification).toBe(true);
    expect(cause.note).toMatch(/child brides/);
    expect(cause.stats.find((s) => s.display === '1/3')?.description).toBe(
      'India has the largest number of brides in the world – one-third of the global total.',
    );
    expect(cause.image.consent).toBe(false);
  });

  it('splits by structure; a paragraph it cannot split stays whole, in its first part', () => {
    const parts = childMarriageParts(cause);
    expect([parts.law?.text, parts.loses?.text].join(' ')).toBe(p2);
    expect([parts.pattern?.text, ...parts.work.map((w) => w.text)].join(' ')).toBe(p3);
    expect(parts.petals.map((petal) => petal.apart)).toEqual([false, false, false, true]);
    const unsplit = p2.replace('boys. ', 'boys.  ');
    const odd = {
      ...cause,
      body: cause.body.map((s, i) => (i === 1 ? { ...s, paragraphs: [unsplit] } : s)),
    };
    const oddParts = childMarriageParts(odd);
    expect(oddParts.law?.text).toBe(unsplit);
    expect(oddParts.loses).toBeUndefined();
    expect(oddParts.petals).toEqual([]);
  });

  it('marks the legal minimums the sentence names', () => {
    for (const { who, age } of AGE_LINE.minimums)
      expect(s2[0]).toContain(`${age} years for ${who}`);
    expect([AGE_LINE.min, AGE_LINE.max]).toEqual([10, 25]);
  });

  it.each([
    [10, false, false, 0],
    [17, false, false, undefined],
    [18, true, false, undefined],
    [20, true, false, undefined],
    [21, true, true, 12],
    [25, true, true, 12],
  ] as const)('at %i: girls %s, boys %s', (age, girls, boys, open) => {
    expect(ageStatus(age).map((s) => s.meets)).toEqual([girls, boys]);
    if (open !== undefined) expect(openPetals(age)).toBe(open);
    else expect(openPetals(age)).toBeLessThan(12); // fully open only from 21
  });

  it('opens petal by petal, never closing as the age rises', () => {
    const ages = Array.from({ length: 16 }, (_, i) => 10 + i);
    const open = ages.map((age) => openPetals(age));
    for (let i = 1; i < open.length; i++) expect(open[i]).toBeGreaterThanOrEqual(open[i - 1]!);
    expect(new Set(open.slice(0, 12)).size).toBe(12); // a change every year up to 21
  });

  it('describes the age for screen readers in one phrase', () => {
    expect(ageValueText(17)).toBe('17 years: below the legal minimum for girls and for boys');
    expect(ageValueText(18)).toBe('18 years: meets the legal minimum for girls, below it for boys');
    expect(ageValueText(21)).toBe('21 years: meets the legal minimum for girls and for boys');
  });

  it('frames the whole photo, no wider than the file, with a complete hero without it', async () => {
    const hero = (await serverHtml(cause.slug)).querySelector('#hero')!;
    const img = hero.querySelector('[data-hero-frame] img')!;
    expect(img.getAttribute('alt')).toBe(cause.image.alt);
    expect(img.getAttribute('width')).toBe('995');
    expect(img.getAttribute('height')).toBe('559');
    expect(img.className).not.toMatch(/object-cover|scale|brightness/); // whole, not cropped
    expect(img.parentElement!.children).toHaveLength(1); // nothing over it
    const frame = hero.querySelector('[data-hero-frame]') as HTMLElement;
    expect(frame.style.getPropertyValue('--frame-w')).toBe('995px');
    expect(frame.closest('[data-parallax]')).not.toBeNull();
    expect(text(hero)).toContain('15 lakh');
    expect(text(hero)).toContain(cause.heroStat.label);
    expect(text(hero)).not.toContain('Source:'); // the legacy page names none

    const { CauseHero } = await import('@/components/causes/CauseHero');
    const container = document.createElement('div');
    container.innerHTML = renderToString(
      <SmoothScrollProvider>
        <CauseHero cause={cause} number={5} total={5} layout="typographic" next="story" />
      </SmoothScrollProvider>,
    );
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('h1')?.textContent).toBe(cause.title);
    expect(text(container)).toContain(cause.heroStat.label);
  });

  it('starts light and ends light, alternating', async () => {
    const html = await serverHtml(cause.slug);
    const order = [...html.querySelectorAll('section[id]')].map(
      (s) => `${s.id}:${s.getAttribute('data-section-theme')}`,
    );
    expect(order).toEqual([
      'hero:dark',
      'story:light',
      'age-line:dark',
      'loses:light',
      'numbers:dark',
      'pattern:light',
      'support:light',
      'more-causes:dark',
    ]);
  });

  it('opens on paragraph 1 in full, its two phrases quietly emphasised', async () => {
    const story = (await serverHtml(cause.slug)).querySelector('#story')!;
    expect(story.querySelector('h2')?.textContent).toBe('A violation of children’s rights');
    const p = story.querySelector('[data-statement]')!;
    expect(text(p)).toBe(p1);
    expect([...p.querySelectorAll('[data-emphasis]')].map((el) => el.textContent)).toEqual([
      'both boys as well as girls',
      'girls are more often and disproportionately hit by it',
    ]);
  });

  it('shows paragraph 2 across the age line and what a child loses, in order', async () => {
    const html = await serverHtml(cause.slug);
    const runs = [...html.querySelectorAll('[data-part-of="1"]')];
    expect(runs.map((el) => el.closest('section')?.id)).toEqual(['age-line', 'loses']);
    expect(runs.map((el) => text(el).trim())).toEqual([s2[0], s2.slice(1).join(' ')]);
  });

  it('server HTML: the scale and its marks, no slider that would do nothing', async () => {
    const section = (await serverHtml(cause.slug)).querySelector('#age-line')!;
    expect(section.querySelector('input')).toBeNull();
    const marks = [...section.querySelectorAll('[data-age-tick][data-mark]')];
    expect(marks.map((el) => el.getAttribute('data-age-tick'))).toEqual(['18', '21']);
    expect(section.querySelectorAll('[data-age-tick]')).toHaveLength(16);
    expect(text(section)).toContain('18: legal minimum for girls');
    expect(text(section)).toContain('21: legal minimum for boys');
    // The flower starts closed (at 10) and is decorative.
    const bloom = section.querySelector('svg[data-bloom]')!;
    expect(bloom.getAttribute('aria-hidden')).toBe('true');
    expect(bloom.querySelectorAll('[data-petal-open]')).toHaveLength(0);
  });

  it('pairs the rest of paragraph 2 with four petals, the harm set apart', async () => {
    const section = (await serverHtml(cause.slug)).querySelector('#loses')!;
    const petals = [...section.querySelectorAll('[data-petal-word]')];
    expect(petals.map((el) => el.getAttribute('data-petal-word'))).toEqual([
      'education',
      'health',
      'protection',
      'under age labour',
    ]);
    expect(petals.map((el) => el.hasAttribute('data-apart'))).toEqual([false, false, false, true]);
    // Marked once each, at first appearance ("health" comes twice in the text).
    expect([...section.querySelectorAll('[data-emphasis]')].map((el) => el.textContent)).toEqual([
      'education',
      'health',
      'protection',
      'under age labour',
    ]);
    for (const svg of section.querySelectorAll('svg')) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('shows the numbers: 15 lakh counts, 1/3 as a third of a circle, 16% as dots', async () => {
    const section = (await serverHtml(cause.slug)).querySelector('#numbers')!;
    expect(figuresIn(section)).toEqual(['15 lakh', '1/3', '16%']);
    for (const stat of cause.stats) expect(text(section)).toContain(stat.description!);
    const circle = section.querySelector('svg[data-fraction-circle]')!;
    expect(circle.querySelectorAll('[data-fraction-part]')).toHaveLength(3);
    expect(circle.querySelectorAll('[data-fraction-filled]')).toHaveLength(1);
    const grid = section.querySelector('svg[data-conviction-grid]')!;
    expect(grid.getAttribute('viewBox')).toBe('0 0 100 100');
    expect(grid.querySelectorAll('[data-dot-lit]')).toHaveLength(16);
    expect([...section.querySelectorAll('figcaption')].map((f) => f.textContent)).toEqual([
      '1 of 3 equal parts filled',
      '16 of 100 dots filled',
    ]);
    // "1/3" is shown as written: its counter does not run.
    const third = [...section.querySelectorAll('[data-counter]')].find(
      (el) => el.querySelector('.sr-only')?.textContent === '1/3',
    )!;
    expect(third.textContent).toContain('1/3');
  });

  it('breaks the pattern: paragraph 3 in two parts, the flower, the petals restored', async () => {
    const section = (await serverHtml(cause.slug)).querySelector('#pattern')!;
    expect(section.getAttribute('data-theme')).toBe('light');
    const runs = [...section.querySelectorAll('[data-part-of="2"]')];
    expect(runs.map((el) => text(el).trim())).toEqual(s3);
    const art = section.querySelector('[data-pattern-break]')!;
    expect(art.getAttribute('aria-hidden')).toBe('true');
    expect(art.querySelectorAll('[data-pattern-line]')).toHaveLength(18);
    expect(art.querySelectorAll('[data-petal-open]')).toHaveLength(12);
    const restored = section.querySelector('[data-childhood-petals="restored"]')!;
    expect(restored.querySelectorAll('[data-petal-word]')).toHaveLength(4);
  });
});

describe('helpers', () => {
  it('emphasis keeps the words and their order', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<p>{withEmphasis('a b c b d', ['b', 'c'])}</p>);
    expect(container.textContent).toBe('a b c b d');
    expect(container.querySelectorAll('strong')).toHaveLength(3);
    expect(withEmphasis('plain', ['missing'])).toBe('plain');
  });

  it('never offers a TODO or unverified contact', () => {
    const contacts = supportContacts({
      ...siteSettings,
      helplines: [{ label: 'Helpline', number: todo('number') }],
    });
    expect(contacts.helplines).toEqual([]);
    expect(contacts.phones.every((p) => !p.needsVerification)).toBe(true);
    expect(contacts.email).toBe(siteSettings.email);
  });

  it('loops from the last cause to the first', () => {
    const { previous, next } = neighbours(causes, 'child-marriage');
    expect(previous.cause.slug).toBe('trafficking');
    expect(next).toEqual({ cause: causes[0], number: 1 });
  });
});
