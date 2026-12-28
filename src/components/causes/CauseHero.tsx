import { ArrowDownIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';

import { Counter } from '@/components/motion/Counter';
import { Parallax } from '@/components/motion/Parallax';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { Section } from '@/components/ui/section';
import type { Cause } from '@/content/types';
import { blurProps } from '@/lib/image';
import { cn } from '@/lib/utils';

import { causeNumber } from './accent';
import { CauseHeroMotion } from './CauseHeroMotion';
import { AccentGlow, PetalRing } from './PetalGlow';
import { causePageTitle } from './registry-data';
import { LineNetwork } from './stories/LineNetwork';

export interface CauseHeroProps {
  cause: Cause;
  /** 1-based position among the causes. */
  number: number;
  total: number;
  /**
   * backdrop = the photo full-bleed behind the text · portrait = the photo whole, beside the text
   * (above it on phones), with nothing over it · typographic = petals and glow, for causes without
   * a photograph that may be shown · inset = a small photo in a sharp frame, at most its own size,
   * beside the text over the line network · frame = a landscape photo whole, in a frame no wider
   * than the file, beside the text (above it on phones). See `causeHeroLayout()`.
   */
  layout: 'backdrop' | 'portrait' | 'inset' | 'frame' | 'typographic';
  /** id of the first section after the hero, for the scroll cue. */
  next: string;
  /** Framing for a `backdrop` photo (see `heroPhoto` in registry-data.ts). */
  photo?: { mobile: string; desktop: string; reveal?: boolean };
}

/**
 * The opening screen of a cause page: breadcrumb, number, h1, blurb and the headline statistic
 * over the cause's photograph (gently parallaxed), beside it as a portrait, or, without one, over
 * the brand's petals in the cause's accent glow. Everything is in the server HTML and readable at
 * once.
 */
export function CauseHero(props: CauseHeroProps) {
  if (props.layout === 'portrait') return <PortraitHero {...props} />;
  if (props.layout === 'inset') return <InsetHero {...props} />;
  if (props.layout === 'frame') return <FrameHero {...props} />;
  if (props.layout === 'backdrop' && props.photo) return <FramedHero {...props} />;
  const { cause, layout } = props;
  const photo = layout === 'backdrop';

  return (
    <Section
      id="hero"
      theme="dark"
      padding="none"
      contained={false}
      aria-labelledby="cause-title"
      className="isolate overflow-clip"
    >
      {photo ? (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Parallax
            speed={6}
            className="absolute inset-0 [&>div]:absolute [&>div]:inset-x-0 [&>div]:-top-[8%] [&>div]:h-[116%]"
          >
            <Image
              src={cause.image.src}
              alt=""
              {...blurProps(cause.image)}
              fill
              preload
              fetchPriority="high"
              sizes="100vw"
              quality={90}
              className="object-cover object-[70%_30%] brightness-[0.8] grayscale-[0.2] lg:object-[right_30%]"
              style={cause.image.focus ? { objectPosition: cause.image.focus } : undefined}
            />
          </Parallax>
          {/* Navy shade where the text sits (left and bottom); the photo stays clear top right. */}
          <div className="absolute inset-0 bg-[linear-gradient(to_top,#070B1F_0%,rgb(7_11_31/0.88)_35%,rgb(7_11_31/0.35)_70%,rgb(7_11_31/0.55)_100%)] lg:bg-[linear-gradient(to_right,#070B1F_0%,rgb(7_11_31/0.92)_38%,rgb(7_11_31/0.35)_70%,rgb(7_11_31/0.2)_100%),linear-gradient(to_top,#070B1F_0%,transparent_35%)]" />
          <AccentGlow className="opacity-60" />
        </div>
      ) : (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <AccentGlow />
          <Parallax
            speed={8}
            className="absolute top-1/2 right-[-35%] w-[min(130vw,760px)] -translate-y-1/2 sm:right-[-18%] lg:right-[-12%] lg:w-[min(54vw,780px)]"
          >
            <div data-hero-art="">
              <PetalRing className="h-auto w-full opacity-60" />
            </div>
          </Parallax>
        </div>
      )}

      <Container className="relative flex min-h-[min(100svh,64rem)] flex-col justify-end pt-[calc(var(--header-h)+2.5rem)] pb-14 md:pb-20">
        <HeroText {...props} />
      </Container>
    </Section>
  );
}

/**
 * The title's words, the last two kept together from 1024px up ("Crimes / Against Women", never a
 * last word alone). On phones each long word takes its own line anyway. The text is unchanged.
 */
function TitleWords({ title }: { title: string }) {
  const words = title.split(/\s+/);
  if (words.length < 3) return title;
  return (
    <>
      {words.slice(0, -2).join(' ')}{' '}
      <span className="lg:whitespace-nowrap">{words.slice(-2).join(' ')}</span>
    </>
  );
}

/** Breadcrumb, number, h1, blurb, headline statistic and scroll cue: the same in every layout. */
function HeroText({
  cause,
  number,
  total,
  next,
  className,
}: CauseHeroProps & { className?: string }) {
  const title = causePageTitle(cause);
  const longest = Math.max(...title.split(/\s+/).map((word) => word.length));
  const { heroStat } = cause;

  return (
    <>
      <CauseHeroMotion
        className={cn('flex max-w-5xl flex-col items-start gap-6 md:gap-8', className)}
      >
        <nav aria-label="Breadcrumb" data-rise="">
          <ol className="flex flex-wrap items-center text-small text-fg-muted">
            <li className="flex items-center">
              <Link
                href="/"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md hover:text-fg focus-visible:outline-2 focus-visible:outline-chakra"
              >
                Home
              </Link>
              <span aria-hidden="true" className="px-2.5 text-fg/40">
                /
              </span>
            </li>
            <li>
              <Link
                href="/#causes"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md hover:text-fg focus-visible:outline-2 focus-visible:outline-chakra"
              >
                Causes
              </Link>
            </li>
          </ol>
        </nav>

        <p data-rise="" className="flex items-center gap-4 text-small text-fg-muted">
          <span className="inline-flex size-12 items-center justify-center rounded-pill border border-[var(--a1)] font-display text-lg font-semibold text-fg">
            {causeNumber(number)}
          </span>
          <span className="sr-only">
            Cause {number} of {total}
          </span>
          <span aria-hidden="true" className="tabular-nums">
            of {causeNumber(total)}
          </span>
        </p>

        <h1
          id="cause-title"
          data-rise=""
          className="cause-title"
          style={{ '--longest': longest } as CSSProperties}
        >
          <TitleWords title={title} />
        </h1>

        <p data-rise="" className="max-w-2xl text-body-l text-fg/85 md:text-[1.25rem]">
          {cause.blurb}
        </p>

        <div
          data-rise=""
          className="flex flex-col gap-1 border-l-2 border-[var(--a1)] pl-5 [border-image:linear-gradient(var(--a1),var(--a2))_1]"
        >
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <Counter
              value={heroStat.value}
              prefix={heroStat.prefix}
              suffix={heroStat.suffix}
              decimals={heroStat.decimals}
              format={heroStat.format}
              className="font-display text-h1 font-semibold text-accent-fg"
            />
            <span className="max-w-md text-body text-fg">{heroStat.label}</span>
          </p>
          {heroStat.source && <p className="text-small text-fg-muted">Source: {heroStat.source}</p>}
        </div>
      </CauseHeroMotion>

      <a
        href={`#${next}`}
        className="group/cue mt-12 inline-flex min-h-11 items-center gap-3 self-start rounded-md text-small text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chakra md:mt-16"
      >
        <span aria-hidden="true" className="relative h-10 w-px overflow-hidden bg-fg/25">
          <span className="cause-scroll-cue absolute inset-0 bg-[linear-gradient(var(--a1),var(--a2))]" />
        </span>
        Scroll to read
        <Icon
          icon={ArrowDownIcon}
          size={16}
          className="transition-transform group-hover/cue:translate-y-0.5"
        />
      </a>
    </>
  );
}

/**
 * The survivor's portrait beside the text (above it on phones). The whole picture is shown, never
 * cropped, zoomed or covered: no text and no shade over the face. A soft accent light on its edge
 * and a slow fade-in (`data-hero-portrait`, in CauseHeroMotion) are its only effects.
 */
function PortraitHero(props: CauseHeroProps) {
  const { image } = props.cause;
  const ratio = image.width && image.height ? `${image.width} / ${image.height}` : '2 / 3';

  return (
    <Section
      id="hero"
      theme="dark"
      padding="none"
      contained={false}
      aria-labelledby="cause-title"
      className="isolate overflow-clip"
    >
      <AccentGlow className="-z-10 opacity-50" />

      <Container className="relative grid gap-10 pt-[calc(var(--header-h)+2rem)] pb-14 md:pb-20 lg:min-h-[min(100svh,64rem)] lg:grid-cols-12 lg:items-center lg:gap-16 lg:pt-[calc(var(--header-h)+2.5rem)]">
        <div className="flex flex-col lg:col-span-7">
          <HeroText {...props} />
        </div>

        <div data-hero-portrait="" className="max-lg:order-first lg:col-span-5">
          <div
            className="relative mx-auto w-full max-w-[17rem] sm:max-w-[20rem] lg:mr-0 lg:h-[min(72svh,46rem)] lg:w-auto lg:max-w-none"
            style={{ aspectRatio: ratio }}
          >
            {/* Edge light: a soft accent glow behind the frame's left edge, never over the face. */}
            <div
              aria-hidden="true"
              data-hero-edge=""
              className="pointer-events-none absolute inset-y-[8%] -left-[18%] -z-10 w-2/3 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--a1)_30%,transparent),transparent)] blur-2xl"
            />
            <div className="relative size-full overflow-hidden rounded-panel bg-sunken shadow-[-24px_0_70px_-34px_var(--a1)] ring-1 ring-[color-mix(in_srgb,var(--a1)_30%,transparent)]">
              <Image
                src={image.src}
                alt={image.alt}
                {...blurProps(image)}
                fill
                preload
                fetchPriority="high"
                sizes={`(min-width: 1024px) min(${Math.round(72 * portraitShare(image))}vh, ${(46 * portraitShare(image)).toFixed(1)}rem), (min-width: 640px) 20rem, 17rem`}
                quality={90}
                className="object-cover"
              />
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-[12%] -left-px w-px bg-[linear-gradient(transparent,var(--a1),transparent)]"
            />
          </div>
        </div>
      </Container>
    </Section>
  );
}

/**
 * A photo framed on its subject. Below xl the photo runs across the top of the screen, framed on
 * `photo.mobile` and starting under the header, and the text sits below it on the navy, so nothing covers the face. From xl the
 * photo fills the first screen of the hero (one screen tall, however tall the text, so the face
 * never grows under it), framed on `photo.desktop`, and is shaded only in the lower-left corner,
 * where the text sits in a narrower column. With `photo.reveal` a navy veil lifts off the photo
 * slowly while a soft accent light comes up (CauseHeroMotion); the server HTML is the final state.
 * No parallax: moving the photo would slide the face under the text.
 */
function FramedHero(props: CauseHeroProps) {
  const { cause, photo } = props;
  if (!photo) return null;
  const focus = { '--focus-m': photo.mobile, '--focus-d': photo.desktop } as CSSProperties;

  return (
    <Section
      id="hero"
      theme="dark"
      padding="none"
      contained={false}
      aria-labelledby="cause-title"
      data-hero-framed=""
      className="isolate overflow-clip"
    >
      <div
        aria-hidden="true"
        data-hero-photo=""
        className="relative -z-10 mt-[var(--header-h)] h-[46svh] max-h-[38rem] min-h-[18rem] xl:absolute xl:inset-x-0 xl:top-0 xl:mt-0 xl:h-[min(100svh,64rem)] xl:max-h-none"
      >
        <Image
          src={cause.image.src}
          alt=""
          {...blurProps(cause.image)}
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1280px) 100vw, (min-width: 768px) 120vw, 165vw"
          quality={75}
          className="object-cover object-[var(--focus-m)] brightness-[0.85] grayscale xl:object-[var(--focus-d)]"
          style={focus}
        />
        {/* Phones and tablets: the photo starts under the header (the eyes stay clear of it and of
            the "Leave this page" link) and fades into the navy below, where the text sits. */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,transparent_48%,rgb(7_11_31/0.85)_82%,#070B1F_100%)] xl:hidden" />
        {/* Desktop: the lower-left corner, where the text sits; the eyes above stay clear. */}
        <div className="absolute inset-0 hidden xl:block xl:bg-[radial-gradient(85%_95%_at_0%_100%,#070B1F_0%,rgb(7_11_31/0.94)_34%,rgb(7_11_31/0.6)_55%,transparent_75%),linear-gradient(to_right,#070B1F_0%,#070B1F_14vw,transparent_30vw),linear-gradient(to_top,#070B1F_0%,transparent_20%),linear-gradient(to_bottom,rgb(7_11_31/0.6)_0%,transparent_18%)]" />
        {/* A soft violet light across the face. */}
        <div
          data-hero-light=""
          className="absolute inset-0 bg-[radial-gradient(45%_55%_at_60%_30%,color-mix(in_srgb,var(--a1)_34%,transparent),transparent_72%)] mix-blend-screen"
        />
        {photo.reveal && <div data-hero-veil="" className="absolute inset-0 bg-bg opacity-0" />}
      </div>

      <Container className="relative -mt-[12svh] flex flex-col pb-14 md:pb-20 xl:mt-0 xl:min-h-[min(100svh,64rem)] xl:justify-end xl:pt-[calc(var(--header-h)+2.5rem)]">
        <HeroText {...props} className="xl:max-w-[34rem]" />
      </Container>
    </Section>
  );
}

/** Width as a share of height (the portrait frame is sized by its height on desktops). */
const portraitShare = (image: Cause['image']) =>
  image.width && image.height ? image.width / image.height : 2 / 3;

/** The widest the inset photo is ever shown, in CSS px, when the file's own width is not known. */
const INSET_MAX = 448;

/**
 * A small photograph (Trafficking: 448 × 293px) in a sharp frame beside the large type, over the
 * dark line network. The frame is never wider than the file (`image.width`), so the photo is
 * never enlarged; on phones it sits above the text, smaller still. No shade or text over it. The
 * network lines draw on once with the hero (`[data-network-line]`, CauseHeroMotion).
 */
function InsetHero(props: CauseHeroProps) {
  const { image } = props.cause;
  const width = Math.min(image.width ?? INSET_MAX, INSET_MAX);
  const ratio = image.width && image.height ? `${image.width} / ${image.height}` : '3 / 2';

  return (
    <Section
      id="hero"
      theme="dark"
      padding="none"
      contained={false}
      aria-labelledby="cause-title"
      data-hero-inset-layout=""
      className="isolate overflow-clip"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <AccentGlow className="opacity-40" />
        <LineNetwork
          cols={8}
          rows={5}
          seed={11}
          mobile={0.32}
          className="absolute inset-0 size-full [mask-image:linear-gradient(to_right,rgb(0_0_0/0.35),black_60%)] opacity-30 max-lg:[mask-image:linear-gradient(to_bottom,black,rgb(0_0_0/0.25))]"
        />
      </div>

      <Container className="relative grid gap-10 pt-[calc(var(--header-h)+2rem)] pb-14 md:pb-20 lg:min-h-[min(100svh,64rem)] lg:grid-cols-12 lg:items-center lg:gap-16 lg:pt-[calc(var(--header-h)+2.5rem)]">
        <div className="flex flex-col lg:col-span-7">
          <HeroText {...props} />
        </div>

        <div data-hero-inset="" className="max-lg:order-first lg:col-span-5">
          <div
            className="relative w-full max-w-[min(100%,18rem)] sm:max-w-[min(100%,22rem)] lg:ml-auto lg:max-w-[var(--inset-w)]"
            style={{ '--inset-w': `${width}px`, aspectRatio: ratio } as CSSProperties}
          >
            {/* Two thin corner marks just outside the frame: the network meeting the photo. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 -left-3 size-8 border-t border-l border-[var(--a2)] opacity-70"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-3 -bottom-3 size-8 border-r border-b border-[var(--a2)] opacity-70"
            />
            <div className="relative size-full overflow-hidden rounded-input bg-sunken ring-1 ring-[color-mix(in_srgb,var(--a2)_40%,transparent)]">
              <Image
                src={image.src}
                alt={image.alt}
                {...blurProps(image)}
                width={image.width ?? INSET_MAX}
                height={image.height ?? Math.round(INSET_MAX / 1.5)}
                preload
                fetchPriority="high"
                sizes={`(min-width: 1024px) ${width}px, (min-width: 640px) 22rem, 18rem`}
                quality={90}
                className="size-full object-cover"
              />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/** The widest a framed photo is ever shown, in CSS px, when the file's own width is not known. */
const FRAME_MAX = 995;

/**
 * A landscape photograph (Child Marriage: 995 × 559px) shown whole in a frame beside the text,
 * above it on phones. Never cropped (her face is at the top edge, her hands in the middle), never
 * wider than the file, nothing over it. A thin accent line offset behind it is the frame. It opens
 * gently from its centre as the hero rises in (`[data-hero-frame]`, CauseHeroMotion) and moves a
 * little against the scroll on desktops: the frame moves, never the photo inside it.
 */
function FrameHero(props: CauseHeroProps) {
  const { image } = props.cause;
  const width = Math.min(image.width ?? FRAME_MAX, FRAME_MAX);
  const height = image.height ?? Math.round((width * 9) / 16);

  return (
    <Section
      id="hero"
      theme="dark"
      padding="none"
      contained={false}
      aria-labelledby="cause-title"
      data-hero-frame-layout=""
      className="isolate overflow-clip"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <AccentGlow className="opacity-50" />
      </div>

      <Container className="relative grid gap-10 pt-[calc(var(--header-h)+2rem)] pb-14 md:pb-20 lg:min-h-[min(100svh,64rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16 lg:pt-[calc(var(--header-h)+2.5rem)]">
        <div className="flex flex-col">
          <HeroText {...props} />
        </div>

        <Parallax speed={4} className="max-lg:order-first">
          <div
            data-hero-frame=""
            className="relative w-full max-w-[min(100%,var(--frame-w))] pr-3 pb-3 sm:pr-4 sm:pb-4 lg:ml-auto"
            style={{ '--frame-w': `${width}px` } as CSSProperties}
          >
            {/* The frame: a thin accent line offset behind the photo, never over it. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 top-3 left-3 rounded-input border border-[color-mix(in_srgb,var(--a2)_55%,transparent)] sm:top-4 sm:left-4"
            />
            <div
              data-hero-photo-frame=""
              className="relative overflow-hidden rounded-input bg-sunken shadow-[0_30px_80px_-40px_var(--a1)] ring-1 ring-[color-mix(in_srgb,var(--a2)_35%,transparent)]"
            >
              <Image
                src={image.src}
                alt={image.alt}
                {...blurProps(image)}
                width={width}
                height={height}
                preload
                fetchPriority="high"
                sizes={`(min-width: 1024px) min(40vw, ${width}px), calc(100vw - 2rem)`}
                quality={90}
                className="block h-auto w-full"
              />
            </div>
          </div>
        </Parallax>
      </Container>
    </Section>
  );
}
