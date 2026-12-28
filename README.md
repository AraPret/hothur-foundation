# Hothur Foundation — Website

The official website of the Hothur Foundation — _Every Hand Lifts a Life_.

The full product, design and architecture spec lives in
[docs/HOTHUR_WEBSITE_MASTER_PLAN.md](docs/HOTHUR_WEBSITE_MASTER_PLAN.md). Read it before making
structural changes (§9 covers project setup and architecture).

## Stack

| Area      | Choice                                                               |
| --------- | -------------------------------------------------------------------- |
| Framework | Next.js (App Router, Turbopack, Cache Components), React 19          |
| Language  | TypeScript (strict, `noUncheckedIndexedAccess`)                      |
| Styling   | Tailwind CSS v4, shadcn/ui (new-york, neutral, CSS variables)        |
| 3D        | three, @react-three/fiber, @react-three/drei                         |
| Motion    | GSAP + @gsap/react, Lenis smooth scroll                              |
| Carousel  | Embla (+ autoplay)                                                   |
| CMS       | Sanity via next-sanity, @sanity/image-url, @portabletext/react       |
| Forms     | react-hook-form + zod                                                |
| Testing   | Vitest + Testing Library (unit), Playwright (e2e)                    |
| Tooling   | ESLint, Prettier (+ Tailwind plugin), Husky + lint-staged, GitHub CI |

## Getting started

Requires **Node 22** (see `.nvmrc`) and **pnpm** (version pinned in `package.json` → `packageManager`).

```bash
nvm use            # or: nvm use 22
corepack enable    # provides the pinned pnpm
pnpm install
cp .env.example .env.local   # then fill in values
pnpm dev           # http://localhost:3000
```

### Environment variables

| Variable                        | Purpose                                                                   |
| ------------------------------- | ------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`          | Canonical site URL (metadataBase, OG, sitemap)                            |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project ID. Leave empty to use the local content in `src/content/` |
| `NEXT_PUBLIC_SANITY_DATASET`    | Sanity dataset (e.g. `production`)                                        |
| `SANITY_API_READ_TOKEN`         | Server-only token for draft/preview reads                                 |

## Scripts

| Script                               | What it does                                                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm dev`                           | Start the dev server (Turbopack)                                                                                               |
| `pnpm build`                         | Production build                                                                                                               |
| `pnpm start`                         | Serve the production build                                                                                                     |
| `pnpm lint`                          | ESLint                                                                                                                         |
| `pnpm typecheck`                     | `next typegen` (route types) + `tsc --noEmit`                                                                                  |
| `pnpm logo`                          | Trim `brand/hothur-logo-source.png` → logo PNG + favicons (`--placeholder` to fake)                                            |
| `pnpm check:contrast`                | WCAG contrast check of the colour tokens (fails < 4.5:1)                                                                       |
| `pnpm content:audit`                 | Lists every TODO, placeholder, fact to verify and missing photo consent in `src/content` (`--strict` exits 1 while any remain) |
| `pnpm format`                        | Prettier write (`format:check` to verify)                                                                                      |
| `pnpm test`                          | Vitest unit tests (`test:watch` for watch)                                                                                     |
| `pnpm e2e`                           | Playwright e2e tests (starts the dev server)                                                                                   |
| `pnpm blur`                          | Rebuild the blurred photo previews in `src/content/blur.json` (after adding photos)                                            |
| `pnpm analyze`                       | Explore the JavaScript bundles (Next.js analyzer)                                                                              |
| `npx --yes @lhci/cli@0.17.0 autorun` | Lighthouse budgets from `lighthouserc.json` (build first)                                                                      |

First-time e2e setup: `pnpm exec playwright install chromium`. To test a production build instead,
start it on a free port (`pnpm build && pnpm start --port 3102`) and run `E2E_PORT=3102 pnpm e2e`:
the tests reuse a server already listening on that port. Lighthouse checks the homepage and the
five cause pages.

A Husky pre-commit hook runs ESLint `--fix` and Prettier on staged files. CI
(`.github/workflows/ci.yml`) runs install → typecheck → contrast → lint → test → build on every push and PR, plus the e2e tests
and the Lighthouse budgets on the production build.

## Design system

"Tricolour at Night" (master plan §3): a dark Ink-Navy canvas lit by saffron, ivory and green, with
Chakra blue/violet accents. All tokens live in `src/styles/globals.css`; preview them at
[/design-system](http://localhost:3000/design-system).

- **Themes:** dark is the default (`<html class="dark">`). Wrap a section in `data-theme="light"`
  for the ivory palette (`data-theme="dark"` switches back). shadcn variables are re-resolved in
  every scope, so components inherit the right colours automatically.
- **Colour utilities:** `bg-bg`, `bg-elevated`, `bg-sunken`, `text-fg`, `text-fg-muted`,
  `text-saffron`, `text-green`, `text-chakra`, `text-violet`, `border-border`, `bg-brand-*`.
- **Type:** `text-display-xl`, `text-display-l`, `text-h1`…`text-h4`, `text-body-l`, `text-body`,
  `text-small`, `text-eyebrow`. Fonts: `font-display` (Clash Display), `font-sans` (Inter),
  `font-serif` (Fraunces italic).
- **Layout and surface:** `container-site`, `section-y`, `rounded-input|card|panel|pill`,
  `bg-grad-tricolour|dawn|chakra`, `grain`. For cards use `border shadow-card glow-inner`: a navy
  drop shadow on light, an inner glow (and no shadow) on dark.
- **Motion:** CSS variables `--duration-*`, `--stagger-*`, `ease-out-expo` / `ease-in-out-quart`;
  the same values for GSAP/Motion come from `src/lib/motion-tokens.ts`. Reduced motion is respected
  globally.

> **Contrast rule:** never use `#FF9933` (`--brand-saffron`, `bg-primary`, or `--saffron-bright` in
> light mode) for **text** on light backgrounds: it is ≈2.0:1. Use `text-saffron`, which is #C2410C
> on light. `pnpm check:contrast` enforces the text pairs in both themes.

### Components

- **Button** (`@/components/ui/button`): variants `primary | secondary | ghost | link | pill | destructive`,
  sizes `sm | md | lg` (plus `icon`). Wrap a Next `<Link>` with `asChild`. `loading` swaps the
  `icon` for the ChakraSpinner, sets `aria-busy` and ignores clicks while keeping focus.
- **Section** sets `data-theme` (`dark | light | sunken`), so everything inside re-themes,
  including dialogs, popovers, selects and tooltips, which render in a portal. Pair it with
  **SectionHeading** (`eyebrow`, stacked `title` lines, `highlight`, `description`, `action`).
- **Card** has `interactive` for the hover lift. **Badge** adds `saffron | green | chakra | violet | outline`.
- **Brand motifs** live in `src/components/brand`. `ChakraFlower` exposes `petalRef` / `coreRef` and
  `data-petal` / `data-band` for GSAP. `CuppedHands` paths use `pathLength="1"`, ready for a
  stroke-dashoffset draw-on.
- Use `<Icon icon={Heart} />` for lucide icons, which defaults to a 1.5px stroke.
- Generated shadcn files import `cn` from `@/lib/utils` (not the `cn` package), so the
  design-system classes merge correctly. Keep that when adding more components.

### Motion and 3D (master plan §7–§8)

Each library has one job (§7.1):

| Library                                          | Used for                                                                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| **Lenis** (`SmoothScrollProvider`, `useLenis()`) | Smooth scrolling only. Driven by GSAP's ticker, so ScrollTrigger updates in the same frame. Off with reduced motion.           |
| **GSAP** (`@/lib/gsap`)                          | Scroll-linked timelines, pinning, preloader, text reveals (SplitText), counters, DrawSVG.                                      |
| **CSS**                                          | Component state: hover, menus, panels, page wipe. `motion/react` is **not** used in shared code: it adds ~55 KB to every page. |
| **R3F** (`LazyCanvas`)                           | 3D scenes only.                                                                                                                |

Rules:

- Import GSAP only from `@/lib/gsap`, and create tweens and ScrollTriggers only inside `useGSAP()`.
  Wrap them in `createLazyMotion()` (sets up near the viewport), `createIdleMotion()` (when the
  browser is free) or `createResponsiveMotion()` (now), all in `@/lib/motion`, so desktop, mobile and reduced-motion
  variants revert cleanly. Animate with `from()`/`fromTo()` so the natural DOM state is the final
  state, which is also what reduced-motion users see.
- Primitives live in `src/components/motion`: `SplitHeading`, `Reveal`, `ImageReveal`, `Counter`,
  `Parallax`, `Magnetic`, `TiltCard`, `Marquee`. `SectionHeading animate` uses `SplitHeading`.
- **One-off reveals** use `whenReached()` with a paused tween, never ScrollTrigger's `once: true`: a
  trigger that removes itself during a refresh crashes ScrollTrigger and leaves content hidden.
- Every 3D scene goes through `<LazyCanvas fallback={…}>`. It shows the fallback on low-end devices
  (`useIsLowEnd`) and with reduced motion, waits for the visitor's first move or scroll (`useIntent`),
  loads three.js only near the viewport, pauses rendering
  off-screen, and releases the WebGL context when its route is hidden.
- Next.js keeps recently visited routes mounted but hidden (`<Activity>`, from `cacheComponents`).
  Effects are cleaned up, the DOM stays. Anything holding a resource beyond an effect must release
  it on effect cleanup, as `LazyCanvas` does.
- Leak check in the console: `__hothurMotion.ScrollTrigger.getAll().length` returns to 0 after
  navigating to a page without animations. `tests/e2e/motion.spec.ts` asserts this, and that
  WebGL contexts are released.
- Hooks (`src/hooks`): `useReducedMotion`, `useIsLowEnd`, `useIsTouch`, `useInView`,
  `useMediaQuery`.

> **Logo:** the current `public/brand/hothur-logo.png` and favicons are **placeholders** rendered from
> the chakra flower. Add the real logo as `brand/hothur-logo-source.png` and run `pnpm logo`.

### Preloader (master plan §4)

The bloom (`src/components/preloader/`) plays on every full page load (entering the site or
refreshing; client-side navigation between pages does not replay it) and lasts exactly 4s from
the moment JS takes over: a 3s intro that always plays to the end, then a 1s reveal. The cupped hands draw on, 24 petals bloom in a spiral, and the core
turns while a ring (no number) shows **real** loading progress: fonts 25%, the hero's first image 50%, the hero's
WebGL scene 25%. Then the hands part and the core opens into a circle that reveals the hero.

- **First frame:** the overlay is server-rendered as the first element in `<body>`, and
  `preloader.css` is render-blocking. `@media (scripting: enabled)` starts the bloom from its
  hidden state (no inline script needed); without JS the static flower shows.
- **No JS:** a CSS animation fades the overlay out at 2s. When React hydrates it adds `.js-preloader`,
  which hands control to GSAP. If hydration arrives after 1.8s the intro is skipped.
- **Reduced motion:** a static flower and wordmark for 400ms, then a 300ms fade, done in CSS from
  the first frame.
- **Skip:** the "Skip intro" button (first focusable element) or Esc plays the exit at 2× speed.
- **While it runs:** Lenis is stopped, `<html>` overflow is hidden (`scrollbar-gutter: stable`, so
  no layout shift), and `<PreloaderShield>` (a `display: contents` wrapper around the page, driven by
  React state so hydration never mismatches) makes the page `aria-busy` and `inert`. Afterwards
  focus moves to `<main>`.
- **Hand-off:** `usePreloaderDone(callback)` runs once when the reveal finishes, or immediately
  if there was no preloader. A `preloader:done` window event also fires.
- **Hero contract:** the hero's first image is rendered with next/image `preload`,
  `fetchPriority="high"` and `data-hero-first`. If the hero mounts WebGL, it puts `data-hero-gl`
  on an element and dispatches `hero:gl-ready` after its first frame. Without the marker, the
  preloader doesn't wait for WebGL: the home hero has no marker, as its WebGL starts at the first
  interaction.

Micro-loaders (§4.6): `<ChakraSpinner>`, `<Skeleton>` (token tint with a shimmer, still under reduced
motion) and `<ImageWithLQIP>` (blurred preview or shimmer, then fade-in, no layout shift).

### Layout (master plan §4.5, §5)

`src/app/(site)/layout.tsx` renders preloader → skip link → header → `<main id="main">` → footer →
floating Donate → cookie notice → custom cursor. Pages render their content only (no `<main>`).

- **Header** (`components/layout/`): fixed, `--header-h` tall (72px, 88px from `lg`). Transparent over
  the hero, solid after 80px, hides on the way down and returns on the way up; never hides while a
  menu is open or keyboard focus is inside. Pages without a full-bleed hero start with `pt-header`.
- **Menus and links** live in `src/content/navigation.ts`; counts and search entries come from the
  content layer through `src/lib/navigation.ts`.
- **Hero contract:** give the hero `id="hero"`, so the floating Donate pill knows when it is past.
- **Cursor labels:** add `data-cursor="View"` (or "Drag", "Donate") to an element.
- **Cookies:** read `useConsent()` / `getConsent()` (`src/lib/consent.ts`). Load non-essential scripts
  only when it is `'all'`.
- **ReadingProgress** is ready for articles; not used yet.
- **Page transition:** `TricolourWipe` (root layout) plays the bands whenever the pathname changes;
  `PageEnter` (each route group's `template.tsx`) scrolls to the top and fades the page in. Back and
  forward keep their scroll position. Browsers with the View Transitions API also keep the old page
  in view until the bands cover it. Reduced motion gets a 150ms crossfade.
- **Routes with dynamic params** need `generateStaticParams` (or a Suspense boundary), because the
  header reads the pathname.

### Home hero (master plan §6.1, §8)

`HeroSlider` (`components/hero/`) is a 13-slide carousel. Embla owns the index on an invisible drag
layer; what you see is either the WebGL petal dissolve (`SlideTransitionCanvas` → `HeroScene` →
`shaders/petalDissolve.ts`) or, on low-end devices and with reduced motion, crossfading photos.

- **Slide 1 is server HTML.** Its text must stay the same elements when it animates in: replacing
  them after the preloader makes them the (late) LCP element.
- **Autoplay** (6.5s) stops for the pause button, keyboard focus, pointer activity, a hidden tab and
  scrolling away. Moving the mouse over the photo pauses it until the pointer rests for 3s
  (`HOVER_IDLE_MS`); over the controls it stays paused. With reduced motion it starts paused.
- **Testing:** `?lowend=1` forces the photo fallback, `?lowend=0` forces WebGL. Browsers that render
  WebGL in software (headless Chromium, machines with no GPU) count as low-end.
- **Large photos** go through `wixFit()`, which asks Wix for a smaller copy.

### Home sections (master plan §6.1, §8)

- **CausesScroller** starts as a native swipeable row (phones, reduced motion, no JS). On desktop
  GSAP pins it (`data-pinned`) and scrolling moves it sideways. Snapping goes through Lenis;
  ScrollTrigger's own `snap` fights it and pulls the visitor back.
- **Counter / ImageReveal `trigger="visible"`** start when the element is really on screen. Use it
  inside horizontal scrollers, where vertical ScrollTriggers fire for every card at once.
- **ReachSection** is three screens of copy over a sticky stage. The static version (flower, then
  SVG map) and the WebGL one (`three/BloomScene`) share one layout, so switching moves nothing.
  `.reach-stage` in globals.css and `stageRect()` in BloomScene must agree.
- **The map of India** comes from `scripts/build-india-map.ts`, which explains the source. It must
  show India's official boundaries: never swap in a generic outline.

### Keeping the homepage fast

- **`<Section deferred>`** (`cv-auto`) skips rendering a section until it is near. Use it below the fold.
- Wrap non-urgent updates of page-wide context in `startTransition`, or React has to hydrate the
  whole page at once.
- Never check WebGL support during load: creating a context can take over a second.
- New photos: run `pnpm blur`. New pages: add them to `src/app/sitemap.ts`.
- On Windows, measure Lighthouse with `--disable-gpu`: some graphics drivers add a second of fake work.

How the cause pages are built (stories loaded per page, motion tokens, layout rules, redirects
from the old addresses) is in [docs/cause-pages.md](docs/cause-pages.md).

Manual checks are in [docs/qa-home.md](docs/qa-home.md); what is missing for launch is in
[docs/launch-blockers.md](docs/launch-blockers.md).

## Content (master plan §1, §10)

Pages get content only through `src/lib/content.ts`: `getSiteSettings()`, `getHeroSlides()`,
`getCauses()`, `getInitiatives()`, `getLeaders()`, `getLatestProgrammes(n)`, `getAwards()`,
`getPress()`, `getAlbums()`, `getPartners()`, `getAraLumiere()`, `getTestimonials()`.

- **Without Sanity** (`NEXT_PUBLIC_SANITY_PROJECT_ID` empty) they return the typed local files in
  `src/content/`. The site builds and runs with no credentials.
- **With Sanity** they run the GROQ queries in `src/lib/sanity/queries.ts`, which project documents
  into the same types (`src/content/types.ts`). Results are cached with `'use cache'` and the
  `sanity` cache tag, so a Sanity webhook can call `revalidateTag('sanity')`.

Rules for content:

- Copy is the legacy site's wording, kept verbatim. Only spelling and typing errors are fixed, and
  each fix is logged in [docs/CONTENT_FIXES.md](docs/CONTENT_FIXES.md).
- **Never invent** quotes, testimonials, statistics or programme titles. Mark gaps with `todo('…')`,
  `placeholder: true` or `needsVerification: true` plus a `note`.
- Every image has alt text. Photos of identifiable people carry `consent: false` until written
  consent is recorded. Survivors are never shown without it.
- Run `pnpm content:audit` to see everything still open before launch.

### Sanity Studio (optional)

`studio/` is a standalone Sanity Studio with schemas for every document type (validation: alt text
required, consent checkbox on photos of people, drag-and-drop order for hero slides). It is not part
of the website build, has its own lockfile and needs **Node 22.21+** (Sanity 7).

No Sanity project exists yet. To create one:

```bash
cd studio
pnpm install --ignore-workspace
pnpm exec sanity login
pnpm exec sanity projects create "Hothur Foundation"   # note the project ID
pnpm exec sanity dataset create production
cp .env.example .env            # set SANITY_STUDIO_PROJECT_ID
pnpm dev                        # Studio at http://localhost:3333
pnpm exec sanity cors add http://localhost:3000 --no-credentials
```

Then set `NEXT_PUBLIC_SANITY_PROJECT_ID` (and `NEXT_PUBLIC_SANITY_DATASET`) in the website's
`.env.local`. Create the documents in the Studio before switching: missing singletons (site settings,
Ara Lumière) fall back to the local content, but lists come back empty.
Check schemas with `pnpm exec sanity schema validate` and `pnpm typecheck` in `studio/`.

## Folder structure

```
src/
  app/
    layout.tsx            Root <html class="dark">/<body>, fonts, global metadata
    (dev)/design-system/  Token preview page (noindex)
    (site)/
      layout.tsx          Site chrome (header/footer/providers)
      template.tsx        Per-navigation wrapper (page transitions)
      page.tsx            Home
  components/
    ui/                   shadcn/ui primitives (brand-themed) + Button, Section, SectionHeading,
                          Container, Icon
    layout/               Header, mega menu, mobile menu, search, footer, cursor, cookie notice
    preloader/            Bloom preloader: Preloader, BloomSVG, useAssetProgress, context, CSS
    transitions/          TricolourWipe, PageEnter
    hero/                 Home hero: slider, WebGL transition, progress ring, thumbnails
    three/                LazyCanvas, SceneCanvas, scenes/, shaders/ (glsl helper)
    sections/             Page sections
    causes/               Cause pages: shared layout, hero, stats, navigation, stories/ (lazy/)
    cards/                Card components
    gallery/              Galleries / carousels
    donate/               Donation UI
    motion/               SmoothScrollProvider + motion primitives
    brand/                ChakraFlower, CuppedHands, Logo, ChakraSpinner, TricolourLine, Grain
      icons/              Programme category icons (chakra-flower style)
  lib/
    content.ts            Content access: Sanity when configured, else src/content
    sanity/               Sanity client, GROQ queries, urlFor image helper
    utils.ts              cn() and small helpers
    gsap.ts               GSAP + plugins (ScrollTrigger, SplitText, DrawSVG), registered once
    lenis.ts              Lenis options + header offset
    motion.ts             createResponsiveMotion (gsap.matchMedia: desktop/mobile/reduced)
    seo.ts                Site metadata helpers
    fonts.ts              next/font setup (Clash Display, Inter, Fraunces)
    motion-tokens.ts      Durations, easings, spring, stagger (mirrors CSS vars)
    structured-data.ts    schema.org JSON-LD (organisation, website, cause breadcrumbs)
  hooks/                  useReducedMotion, useIsLowEnd, useIsTouch, useInView, useMediaQuery
  content/                Typed local content (types.ts = content model; one file per collection)
  styles/globals.css      Design tokens, Tailwind theme, type scale, utilities
  fonts/                  Self-hosted Clash Display WOFF2 files
public/
  brand/                  Logos, favicons
  images/                 Static images
tests/
  unit/                   Vitest tests
  e2e/                    Playwright tests
scripts/
  check-contrast.ts       WCAG contrast check (run by CI)
  trim-logo.ts            Logo trim + favicon/icon export (`pnpm logo`)
  content-audit.ts        Open content items before launch (`pnpm content:audit`)
studio/                   Optional Sanity Studio (standalone, Node 22.21+)
docs/                     Project documentation (CONTENT_FIXES.md, cause-pages.md, launch-blockers.md)
```
