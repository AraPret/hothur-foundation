import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  albums,
  awards,
  causes,
  heroSlides,
  initiatives,
  leaders,
  partners,
  press,
  programmes,
  siteSettings,
  testimonials,
} from '@/content';
import { parseAwardYear } from '@/content/awards';
import { isTodo, todo, type ContentImage } from '@/content/types';
import {
  getAraLumiere,
  getCauses,
  getHeroSlides,
  getLatestProgrammes,
  getSiteSettings,
  getTestimonials,
  stripNulls,
} from '@/lib/content';
import { isSanityConfigured } from '@/lib/sanity/env';

/** Every image anywhere in a value. */
function collectImages(value: unknown, out: ContentImage[] = []): ContentImage[] {
  if (Array.isArray(value)) value.forEach((v) => collectImages(v, out));
  else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.src === 'string' && 'alt' in obj) out.push(obj as unknown as ContentImage);
    Object.values(obj).forEach((v) => collectImages(v, out));
  }
  return out;
}

const all = {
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
};

describe('site settings (master plan §1)', () => {
  it('has the exact organisation facts', () => {
    expect(siteSettings).toMatchObject({
      name: 'Hothur Foundation',
      founded: 2011,
      tagline: 'Every Hand Lifts a Life',
      email: 'contact@hothurfoundation.com',
    });
    expect(siteSettings.phones.map((p) => p.display)).toEqual([
      '+91-80-22343741',
      '+91-80-22343645',
    ]);
    expect(siteSettings.stats.map((s) => `${s.display} ${s.label}`)).toEqual([
      '730+ Programmes',
      '10.5M+ Beneficiaries',
      'Since 2011 Giving back',
      '3 Offices',
    ]);
  });

  it('has the three offices with PIN codes and the registered office in Bengaluru', () => {
    expect(siteSettings.offices.map((o) => [o.id, o.postalCode, o.kind])).toEqual([
      ['bengaluru', '560052', 'registered'],
      ['bellary', '583104', 'regional'],
      ['hospet', '583201', 'regional'],
    ]);
    for (const o of siteSettings.offices) {
      expect(o.lat).toBeGreaterThan(12);
      expect(o.lat).toBeLessThan(16);
      expect(o.lng).toBeGreaterThan(76);
      expect(o.lng).toBeLessThan(78);
    }
  });

  it('has every registration number as published', () => {
    const reg = Object.fromEntries(siteSettings.registrations.map((r) => [r.id, r]));
    expect(reg['12a']?.date).toBe('2012-08-22');
    expect(reg['12a']?.reference).toContain('DATED 22/08/2012');
    expect(reg['80g']?.value).toBe('BLR/2017-18/80G/10061');
    expect(reg.fcra?.value).toBe('94421690');
    expect(reg.darpan?.value).toBe('KA2018/183564');
    expect(reg.gst?.value).toBe('29AABTH0326FIZ0');
    expect(reg.iec?.value).toBe('AABTH0326F');
    expect(reg.pan?.needsVerification).toBe(true);
    expect(reg.pan?.variants).toContain('AABTH036F');
  });

  it('marks the missing helpline as a TODO placeholder', () => {
    expect(siteSettings.helplines.every((h) => h.placeholder && isTodo(h.number))).toBe(true);
  });

  it('uses the four official social links', () => {
    expect(siteSettings.socials.map((s) => s.href)).toEqual([
      'https://www.instagram.com/hothurfoundation/',
      'https://twitter.com/hothurgivesback',
      'https://www.facebook.com/Hothur-Foundation-368379923769447',
      'https://www.youtube.com/channel/UCvhlpmiMyZCVBGAwKOdz3XA',
    ]);
  });
});

describe('hero slides', () => {
  it('has 13 slides in order, each highlighting a word from its headline', () => {
    expect(heroSlides).toHaveLength(13);
    heroSlides.forEach((slide, i) => {
      expect(slide.order).toBe(i + 1);
      expect(slide.headline).toContain(slide.highlightWord);
    });
    expect(heroSlides.slice(0, 4).map((s) => [s.headline, s.highlightWord])).toEqual([
      ['Every Hand Lifts a Life', 'Lifts'],
      ['A Tradition of Giving', 'Giving'],
      ['Scars Will Not Stop Them', 'Stop'],
      ['No One Sleeps Hungry', 'Hungry'],
    ]);
  });

  it('uses the captured images for slides 1–3 and marks 4–13 as placeholders', () => {
    expect(heroSlides.slice(0, 3).every((s) => !s.placeholder)).toBe(true);
    expect(
      heroSlides
        .slice(3)
        .every((s) => s.placeholder && s.note?.includes('replace with original hero slide')),
    ).toBe(true);
  });

  it('uses each cause’s original CTA label', () => {
    for (const c of causes) {
      const slide = heroSlides.find((s) => s.cta.href === c.cta.href);
      expect(slide?.cta.label, c.slug).toBe(c.cta.label);
    }
  });
});

describe('causes and initiatives', () => {
  it('has the five causes with their original CTA labels', () => {
    expect(causes.map((c) => [c.slug, c.cta.label])).toEqual([
      ['crime-against-women', 'Learn More'],
      ['acid-attack', 'Support Us'],
      ['domestic-violence', 'Act Now'],
      ['trafficking', 'Read Now'],
      ['child-marriage', 'Know More'],
    ]);
    for (const c of causes) expect(c.cta.href).toBe(`/causes/${c.slug}`);
  });

  it('keeps every cause statistic', () => {
    const displays = Object.fromEntries(causes.map((c) => [c.slug, c.stats.map((s) => s.display)]));
    expect(displays).toEqual({
      'crime-against-women': ['30%', '27%', '44%', '52%', '71%'],
      'acid-attack': ['1000+', '₹25/ltr', '228', '1'],
      'domestic-violence': ['92%', '3rd', '14%'],
      trafficking: ['10 lakh', '1000+', '220', '80%', '50%'],
      'child-marriage': ['15 lakh', '1/3', '16%'],
    });
  });

  it('has the three initiatives with their original CTA labels and NutriMeals figures', () => {
    expect(initiatives.map((i) => [i.title, i.cta.label])).toEqual([
      ['#HothurEmpowers', 'Know More'],
      ['#HothurNutriMeals', 'Read More'],
      ['#HothurWarriors', 'View More'],
    ]);
    const nutri = initiatives.find((i) => i.slug === 'hothur-nutrimeals');
    expect(nutri?.stats.map((s) => s.display)).toEqual(
      expect.arrayContaining(['87.5 lakh', '2 lakh']),
    );
  });
});

describe('people and quotes', () => {
  it('has the three leaders', () => {
    expect(leaders.map((l) => `${l.name}, ${l.title}`)).toEqual([
      'Hothur Abdul Wahab, Founder Trustee',
      'Hothur Shadab Wahab, Managing Trustee',
      'Kulsum Shadab Wahab, Executive Director',
    ]);
  });

  it('only carries a quote with a recorded source', () => {
    for (const l of leaders)
      if (l.quote && !isTodo(l.quote)) expect(l.quoteSource, l.id).toMatch(/^https:\/\//);
  });

  it('never ships invented testimonials', () => {
    expect(testimonials).toEqual([]);
  });
});

describe('collections', () => {
  it('has the expected counts', () => {
    expect(awards).toHaveLength(23);
    expect(press).toHaveLength(12);
    expect(albums).toHaveLength(9);
    expect(partners).toHaveLength(6);
    expect(programmes).toHaveLength(8);
  });

  it('parses award years only where the title has one', () => {
    expect(parseAwardYear('Asian Arab Award 2019')).toBe(2019);
    expect(parseAwardYear('Womenpreneurs Award')).toBeUndefined();
    expect(awards.filter((a) => a.year !== undefined)).toHaveLength(14);
  });

  it('numbers the latest programmes #200 down to #193, starting with the burn patient', () => {
    expect(programmes.map((p) => p.number)).toEqual([200, 199, 198, 197, 196, 195, 194, 193]);
    expect(programmes[0]).toMatchObject({
      title: 'Medical Aid for Young Burn Patient',
      date: '2025-07',
    });
    expect(programmes[1]?.title).toBe('Medical Reimbursement for Akkayamma (Acid Attack Survivor)');
    for (const p of programmes) expect(p.images.length).toBeGreaterThan(0);
  });

  it('gives every image alt text and a Wix CDN URL or a file in public/images', () => {
    const images = collectImages(all);
    expect(images.length).toBeGreaterThan(50);
    for (const img of images) {
      expect(img.alt.trim().length, img.src).toBeGreaterThan(4);
      if (img.src.startsWith('/')) {
        expect(img.src).toMatch(/^\/images\/[a-z0-9/-]+\.(webp|jpe?g|png)$/);
        expect(existsSync(join(process.cwd(), 'public', img.src)), img.src).toBe(true);
      } else {
        expect(img.src).toMatch(
          /^https:\/\/static\.wixstatic\.com\/media\/[0-9a-f]{6}_[0-9a-f]{32}~mv2\.(jpe?g|png)$/,
        );
      }
    }
  });
});

describe('content access layer', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('reads local content when Sanity is not configured', async () => {
    vi.stubEnv('NEXT_PUBLIC_SANITY_PROJECT_ID', '');
    expect(isSanityConfigured()).toBe(false);
    await expect(getSiteSettings()).resolves.toBe(siteSettings);
    await expect(getHeroSlides()).resolves.toBe(heroSlides);
    await expect(getCauses()).resolves.toBe(causes);
    expect((await getAraLumiere()).href).toBe('https://www.aralumiere.com');
    await expect(getTestimonials()).resolves.toEqual([]);
  });

  it('returns the n latest programmes, newest first', async () => {
    vi.stubEnv('NEXT_PUBLIC_SANITY_PROJECT_ID', '');
    expect((await getLatestProgrammes(3)).map((p) => p.number)).toEqual([200, 199, 198]);
  });

  it('switches to Sanity when a project ID is set', () => {
    vi.stubEnv('NEXT_PUBLIC_SANITY_PROJECT_ID', 'abc123');
    expect(isSanityConfigured()).toBe(true);
  });

  it('strips GROQ nulls so Sanity results match the optional fields', () => {
    expect(stripNulls({ a: 1, b: null, c: [{ d: null, e: 'x' }] })).toEqual({
      a: 1,
      c: [{ e: 'x' }],
    });
  });

  it('builds TODO markers the audit can find', () => {
    expect(todo('x')).toBe('TODO: x');
    expect(isTodo(todo('x'))).toBe(true);
    expect(isTodo('Today')).toBe(false);
  });
});
