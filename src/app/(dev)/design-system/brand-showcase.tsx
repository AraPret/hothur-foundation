import { ArrowRight, Heart, HandHeart } from 'lucide-react';
import Link from 'next/link';

import { ChakraFlower } from '@/components/brand/ChakraFlower';
import { ChakraSpinner } from '@/components/brand/ChakraSpinner';
import { CuppedHands } from '@/components/brand/CuppedHands';
import { Grain } from '@/components/brand/Grain';
import { Logo } from '@/components/brand/Logo';
import { TricolourLine } from '@/components/brand/TricolourLine';
import { CATEGORY_ICONS } from '@/components/brand/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { SectionHeading } from '@/components/ui/section-heading';

const VARIANTS = ['primary', 'secondary', 'ghost', 'link', 'pill', 'destructive'] as const;
const SIZES = ['sm', 'md', 'lg'] as const;

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 border-t pt-8">
      <h3 className="text-h4">{title}</h3>
      {children}
    </div>
  );
}

/** Buttons, badges, cards and headings: rendered in both a dark and a light Section. */
export function ComponentShowcase() {
  return (
    <div className="flex flex-col gap-12">
      <Block title="Buttons: variants × sizes">
        <div className="flex flex-col gap-5">
          {VARIANTS.map((variant) => (
            <div key={variant} className="flex flex-wrap items-center gap-4">
              <code className="w-24 text-small text-fg-muted">{variant}</code>
              {SIZES.map((size) => (
                <Button key={size} variant={variant} size={size}>
                  {variant === 'link' ? 'Read our story' : `Donate ${size}`}
                </Button>
              ))}
            </div>
          ))}
        </div>
      </Block>

      <Block title="Buttons: states">
        <div className="flex flex-wrap items-center gap-4">
          <Button icon={<Heart />}>With icon</Button>
          <Button loading icon={<Heart />}>
            Processing
          </Button>
          <Button variant="secondary" loading>
            Saving
          </Button>
          <Button disabled>Disabled</Button>
          <Button variant="secondary" disabled>
            Disabled
          </Button>
          <Button asChild variant="secondary" icon={<HandHeart />}>
            <Link href="#buttons">asChild → Next Link</Link>
          </Button>
          <Button size="icon" variant="ghost" aria-label="Next">
            <ArrowRight />
          </Button>
        </div>
        <p className="text-small text-fg-muted">
          Tab through the buttons to see the Chakra focus ring. Loading buttons keep focus, set
          aria-busy and announce “Loading”.
        </p>
      </Block>

      <Block title="Badges">
        <div className="flex flex-wrap gap-3">
          {(
            ['saffron', 'green', 'chakra', 'violet', 'outline', 'default', 'secondary'] as const
          ).map((v) => (
            <Badge key={v} variant={v}>
              {v}
            </Badge>
          ))}
        </div>
      </Block>

      <Block title="Cards">
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Static card</CardTitle>
              <CardDescription>rounded-card · bg-elevated · border</CardDescription>
            </CardHeader>
            <CardContent className="text-small text-fg-muted">
              Soft navy shadow in light sections, inner glow in dark.
            </CardContent>
          </Card>
          <Card interactive tabIndex={0}>
            <CardHeader>
              <Badge variant="green" className="mb-2">
                Education
              </Badge>
              <CardTitle>Interactive card</CardTitle>
              <CardDescription>Hover (or focus) to lift.</CardDescription>
            </CardHeader>
          </Card>
          <Card interactive className="relative overflow-hidden">
            <Grain />
            <CardHeader>
              <CardTitle>With grain</CardTitle>
              <CardDescription>&lt;Grain /&gt; overlay inside a card.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </Block>

      <Block title="SectionHeading">
        <div className="flex flex-col gap-12">
          <SectionHeading
            eyebrow="Our legacy"
            title={['A tradition', 'of giving']}
            highlight="giving"
            description="Stacked display lines with a saffron highlight, plus a description and an action."
            action={
              <Button variant="secondary" icon={<ArrowRight />}>
                Our story
              </Button>
            }
            as="h3"
          />
          <SectionHeading
            eyebrow="Programmes"
            title="Where your help goes"
            highlight="help"
            size="h1"
            align="center"
            description="Centred, h1-sized variant."
            as="h3"
          />
        </div>
      </Block>
    </div>
  );
}

/** Brand motifs. Rendered once (dark) with light-scoped samples where relevant. */
export function BrandShowcase() {
  return (
    <div className="flex flex-col gap-12">
      <Block title="ChakraFlower">
        <div className="flex flex-wrap items-end gap-10">
          <figure className="flex flex-col items-center gap-2">
            <ChakraFlower size={180} />
            <figcaption className="text-small text-fg-muted">full</figcaption>
          </figure>
          <figure className="flex flex-col items-center gap-2">
            <ChakraFlower size={180} spin label="Chakra flower, spinning" />
            <figcaption className="text-small text-fg-muted">full · spin (spokes, 40s)</figcaption>
          </figure>
          <figure className="flex flex-col items-center gap-2 text-saffron">
            <ChakraFlower size={120} variant="mono" />
            <figcaption className="text-small text-fg-muted">mono (currentColor)</figcaption>
          </figure>
          <figure className="flex flex-col items-center gap-2 text-fg">
            <ChakraFlower size={120} variant="outline" />
            <figcaption className="text-small text-fg-muted">outline</figcaption>
          </figure>
          <div data-theme="light" className="flex flex-col items-center gap-2 rounded-card p-4">
            <ChakraFlower size={120} />
            <span className="text-small text-fg-muted">on ivory</span>
          </div>
        </div>
      </Block>

      <Block title="CuppedHands">
        <div className="flex flex-wrap items-end gap-10">
          <figure className="flex flex-col items-center gap-2">
            <CuppedHands width={220} />
            <figcaption className="text-small text-fg-muted">outline (pathLength=1)</figcaption>
          </figure>
          <figure className="flex flex-col items-center gap-2">
            <CuppedHands width={220} variant="filled" />
            <figcaption className="text-small text-fg-muted">filled (Donate CTA)</figcaption>
          </figure>
          <div data-theme="light" className="flex flex-col items-center gap-2 rounded-card p-4">
            <CuppedHands width={180} className="text-fg" />
            <span className="text-small text-fg-muted">outline · text-fg on ivory</span>
          </div>
        </div>
      </Block>

      <Block title="Logo">
        <div className="flex flex-wrap items-center gap-10">
          <Logo size={56} />
          <Logo variant="mark" size={56} />
          <div data-theme="light" className="rounded-card p-4">
            <Logo size={48} />
          </div>
        </div>
        <p className="text-small text-saffron">
          Placeholder: generated from the chakra flower until brand/hothur-logo-source.png is added
          (run <code>pnpm logo</code>).
        </p>
      </Block>

      <Block title="ChakraSpinner">
        <div className="flex items-center gap-8">
          <ChakraSpinner size={16} />
          <ChakraSpinner size={24} />
          <ChakraSpinner size={40} label="Loading programmes" />
        </div>
      </Block>

      <Block title="TricolourLine">
        <div className="flex flex-col gap-6">
          <TricolourLine />
          <TricolourLine animate className="max-w-md" />
          <span className="text-small text-fg-muted">static · animated scaleX reveal</span>
        </div>
      </Block>

      <Block title="Category icons (chakra-flower style)">
        <div className="flex flex-wrap gap-8">
          {Object.entries(CATEGORY_ICONS).map(([name, CategoryIcon]) => (
            <figure key={name} className="flex flex-col items-center gap-2">
              <div className="flex size-16 items-center justify-center rounded-card border bg-elevated">
                <CategoryIcon size={32} petalClassName="text-saffron" title={name} />
              </div>
              <figcaption className="text-small text-fg-muted capitalize">{name}</figcaption>
            </figure>
          ))}
          <figure className="flex flex-col items-center gap-2">
            <div className="flex size-16 items-center justify-center gap-1 rounded-card border bg-elevated">
              {Object.entries(CATEGORY_ICONS)
                .slice(0, 3)
                .map(([name, CategoryIcon]) => (
                  <CategoryIcon key={name} size={16} />
                ))}
            </div>
            <figcaption className="text-small text-fg-muted">16px</figcaption>
          </figure>
        </div>
      </Block>

      <Block title="Icon wrapper (lucide, 1.5px stroke)">
        <div className="flex items-center gap-6 text-fg">
          <Icon icon={Heart} />
          <Icon icon={HandHeart} size={28} />
          <Icon icon={ArrowRight} label="Next" className="text-saffron" />
        </div>
      </Block>
    </div>
  );
}
