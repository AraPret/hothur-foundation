import type { Metadata } from 'next';
import Link from 'next/link';

import { Section as ThemeSection } from '@/components/ui/section';
import { duration, ease, gsapEase, spring, stagger } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

import { BrandShowcase, ComponentShowcase } from './brand-showcase';
import { MotionShowcase } from './motion-showcase';
import { ShadcnShowcase } from './shadcn-showcase';
import { TokenValue } from './token-value';

export const metadata: Metadata = {
  title: 'Design system',
  description: 'Internal preview of the Hothur Foundation design tokens.',
  // Internal page: never indexed. Also keep it out of the sitemap when one is added.
  robots: { index: false, follow: false, nocache: true },
};

const THEME_TOKENS = [
  '--bg',
  '--bg-elevated',
  '--bg-sunken',
  '--fg',
  '--fg-muted',
  '--saffron',
  '--saffron-bright',
  '--green',
  '--chakra',
  '--violet',
  '--border',
  '--danger',
] as const;

const BRAND_TOKENS = [
  '--brand-saffron',
  '--brand-ivory',
  '--brand-green',
  '--brand-navy',
  '--brand-chakra',
  '--brand-violet',
] as const;

const TYPE_SCALE = [
  { cls: 'text-display-xl', sample: 'Every hand' },
  { cls: 'text-display-l', sample: 'Lifts a life' },
  { cls: 'text-h1', sample: 'Heading one', as: 'h1' },
  { cls: 'text-h2', sample: 'Heading two', as: 'h2' },
  { cls: 'text-h3', sample: 'Heading three', as: 'h3' },
  { cls: 'text-h4', sample: 'Heading four', as: 'h4' },
  {
    cls: 'text-body-l',
    sample:
      'Body large — we work alongside communities so that every child can learn, every family can heal, and every hand that helps lifts a life.',
  },
  {
    cls: 'text-body',
    sample:
      'Body — the default reading size for paragraphs, set in Inter at 16px with a generous 1.7 line-height.',
  },
  { cls: 'text-small', sample: 'Small — captions, meta and helper text.' },
  { cls: 'text-eyebrow', sample: 'Eyebrow label' },
] as const;

const TEXT_PAIRS = [
  { cls: 'text-fg', label: 'fg' },
  { cls: 'text-fg-muted', label: 'fg-muted' },
  { cls: 'text-saffron', label: 'saffron' },
  { cls: 'text-green', label: 'green' },
  { cls: 'text-chakra', label: 'chakra' },
  { cls: 'text-violet', label: 'violet' },
] as const;

function Section({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('border-t py-12 first:border-t-0', className)}>
      <h2 className="mb-6 text-h3">{title}</h2>
      {children}
    </section>
  );
}

function Swatch({ token }: { token: `--${string}` }) {
  return (
    <div className="flex flex-col gap-2">
      <div
        className="aspect-[4/3] rounded-card border"
        style={{ backgroundColor: `var(${token})` }}
      />
      <div className="flex flex-col">
        <span className="text-small font-medium">{token}</span>
        <TokenValue name={token} />
      </div>
    </div>
  );
}

function ThemeShowcase({ label }: { label: string }) {
  return (
    <>
      <Section title={`Colour tokens — ${label}`}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {THEME_TOKENS.map((t) => (
            <Swatch key={t} token={t} />
          ))}
        </div>
      </Section>

      <Section title={`Text on canvas — ${label}`}>
        <div className="grid gap-4 md:grid-cols-3">
          {(['bg-bg', 'bg-elevated', 'bg-sunken'] as const).map((surface) => (
            <div key={surface} className={cn('rounded-card border p-6', surface)}>
              <p className="mb-3 text-eyebrow">{surface}</p>
              <ul className="space-y-1">
                {TEXT_PAIRS.map((p) => (
                  <li key={p.cls} className={cn('text-body font-medium', p.cls)}>
                    {p.label} — The quick brown fox
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title={`Elevation — ${label}`}>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-card border bg-elevated p-6 shadow-card glow-inner">
            <p className="text-h4">Card</p>
            <p className="text-small text-fg-muted">
              border · shadow-card · glow-inner — shadow on light, inner glow on dark.
            </p>
          </div>
          <div className="rounded-card border bg-card p-6 text-card-foreground shadow-card glow-inner">
            <p className="text-h4">shadcn card colours</p>
            <p className="text-small text-muted-foreground">bg-card / text-muted-foreground</p>
          </div>
          <div className="flex items-center gap-3 rounded-card border p-6">
            <span className="rounded-pill bg-primary px-5 py-2 font-semibold text-primary-foreground">
              Donate
            </span>
            <span className="rounded-pill bg-secondary px-5 py-2 text-secondary-foreground">
              Secondary
            </span>
          </div>
        </div>
      </Section>
    </>
  );
}

export default function DesignSystemPage() {
  return (
    <main className="flex-1">
      <header className="grain bg-grad-dawn section-y">
        <div className="relative z-[2] container-site">
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-eyebrow">Hothur Foundation · Design system</p>
            <Link href="/" className="text-small text-fg-muted underline" data-testid="home-link">
              ← Home
            </Link>
          </div>
          <h1 className="text-display-xl">Tricolour at night</h1>
          <p className="mt-6 max-w-2xl text-body-l text-fg-muted">
            Ink-Navy canvas lit by saffron, ivory and green, with Chakra blue and violet accents.
            This page renders every token from <code>src/styles/globals.css</code> in the default
            dark theme and inside a <code>data-theme=&quot;light&quot;</code> section.
          </p>
          <blockquote className="mt-8 max-w-xl font-serif text-h3 italic">
            &ldquo;Every hand lifts a life.&rdquo;
          </blockquote>
        </div>
      </header>

      <div className="container-site">
        <ThemeShowcase label="dark (default)" />
      </div>

      <div data-theme="light">
        <div className="container-site">
          <ThemeShowcase label="light (data-theme scoped)" />
        </div>
      </div>

      <div className="container-site">
        <Section title="Brand constants (identical in every theme)">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {BRAND_TOKENS.map((t) => (
              <Swatch key={t} token={t} />
            ))}
          </div>
        </Section>

        <Section title="Gradients">
          <div className="grid gap-4 md:grid-cols-3">
            {(['bg-grad-tricolour', 'bg-grad-dawn', 'bg-grad-chakra'] as const).map((g) => (
              <div key={g} className="flex flex-col gap-2">
                <div className={cn('h-40 rounded-card border', g)} />
                <code className="text-small text-fg-muted">.{g}</code>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Type scale">
          <div className="flex flex-col gap-8">
            {TYPE_SCALE.map((t) => {
              const Tag = 'as' in t ? t.as : 'p';
              return (
                <div key={t.cls} className="grid gap-2 md:grid-cols-[12rem_1fr] md:items-baseline">
                  <code className="text-small text-fg-muted">.{t.cls}</code>
                  <Tag className={t.cls}>{t.sample}</Tag>
                </div>
              );
            })}
            <div className="grid gap-2 md:grid-cols-[12rem_1fr] md:items-baseline">
              <code className="text-small text-fg-muted">.font-serif italic</code>
              <p className="font-serif text-h3 italic">
                &ldquo;Fraunces italic for pull quotes.&rdquo;
              </p>
            </div>
          </div>
        </Section>

        <Section title="Radii">
          <div className="flex flex-wrap items-end gap-6">
            {(['rounded-input', 'rounded-card', 'rounded-panel', 'rounded-pill'] as const).map(
              (r) => (
                <div key={r} className="flex flex-col items-center gap-2">
                  <div className={cn('size-28 border bg-elevated', r)} />
                  <code className="text-small text-fg-muted">.{r}</code>
                </div>
              ),
            )}
          </div>
        </Section>

        <Section title="Grain">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex h-48 items-center justify-center rounded-panel border bg-elevated">
              <span className="text-small text-fg-muted">without .grain</span>
            </div>
            <div className="grain flex h-48 items-center justify-center rounded-panel border bg-elevated">
              <span className="text-small text-fg-muted">with .grain (6% noise)</span>
            </div>
          </div>
        </Section>

        <Section title="Focus ring">
          <p className="mb-4 text-body text-fg-muted">
            Press <kbd>Tab</kbd> to move through these — 2px Chakra outline, 2px offset.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              className="rounded-pill bg-primary px-5 py-2 font-semibold text-primary-foreground"
            >
              Primary button
            </button>
            <a href="#focus-demo" id="focus-demo" className="text-chakra underline">
              Text link
            </a>
            <input
              aria-label="Demo input"
              placeholder="Input"
              className="rounded-input border bg-elevated px-3 py-2"
            />
          </div>
          <div data-theme="light" className="mt-6 flex flex-wrap gap-4 rounded-card p-6">
            <button type="button" className="rounded-pill border px-5 py-2">
              Light-scope button
            </button>
            <a href="#focus-demo" className="text-chakra underline">
              Light-scope link
            </a>
          </div>
        </Section>

        <Section title="Motion tokens">
          <pre className="overflow-x-auto rounded-card border bg-sunken p-6 font-mono text-small">
            {JSON.stringify({ duration, ease, gsapEase, spring, stagger }, null, 2)}
          </pre>
        </Section>

        <Section title="Brand motifs">
          <BrandShowcase />
        </Section>
      </div>

      <ThemeSection theme="dark" padding="md" aria-labelledby="motion" id="motion-section">
        <h2 id="motion" className="mb-10 text-h2">
          Motion
        </h2>
        <MotionShowcase />
      </ThemeSection>

      <ThemeSection theme="dark" padding="md" aria-labelledby="components-dark" id="buttons">
        <h2 id="components-dark" className="mb-10 text-h2">
          Components · dark Section
        </h2>
        <ComponentShowcase />
      </ThemeSection>

      <ThemeSection theme="light" padding="md" aria-labelledby="components-light">
        <h2 id="components-light" className="mb-10 text-h2">
          Components · light Section
        </h2>
        <ComponentShowcase />
      </ThemeSection>

      <ThemeSection theme="sunken" padding="md" aria-labelledby="shadcn-dark">
        <h2 id="shadcn-dark" className="mb-10 text-h2">
          shadcn/ui · sunken (dark) Section
        </h2>
        <ShadcnShowcase scope="dark" />
      </ThemeSection>

      <ThemeSection theme="light" padding="md" aria-labelledby="shadcn-light">
        <h2 id="shadcn-light" className="mb-10 text-h2">
          shadcn/ui · light Section
        </h2>
        <ShadcnShowcase scope="light" />
      </ThemeSection>
    </main>
  );
}
