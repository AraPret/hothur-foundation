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
| Motion    | GSAP + @gsap/react, Lenis smooth scroll, Motion (`motion/react`)     |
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

| Variable                        | Purpose                                        |
| ------------------------------- | ---------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`          | Canonical site URL (metadataBase, OG, sitemap) |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project ID                              |
| `NEXT_PUBLIC_SANITY_DATASET`    | Sanity dataset (e.g. `production`)             |
| `SANITY_API_READ_TOKEN`         | Server-only token for draft/preview reads      |

## Scripts

| Script                | What it does                                                                        |
| --------------------- | ----------------------------------------------------------------------------------- |
| `pnpm dev`            | Start the dev server (Turbopack)                                                    |
| `pnpm build`          | Production build                                                                    |
| `pnpm start`          | Serve the production build                                                          |
| `pnpm lint`           | ESLint                                                                              |
| `pnpm typecheck`      | `next typegen` (route types) + `tsc --noEmit`                                       |
| `pnpm logo`           | Trim `brand/hothur-logo-source.png` → logo PNG + favicons (`--placeholder` to fake) |
| `pnpm check:contrast` | WCAG contrast check of the colour tokens (fails < 4.5:1)                            |
| `pnpm format`         | Prettier write (`format:check` to verify)                                           |
| `pnpm test`           | Vitest unit tests (`test:watch` for watch)                                          |
| `pnpm e2e`            | Playwright e2e tests (starts the dev server)                                        |

First-time e2e setup: `pnpm exec playwright install chromium`.

A Husky pre-commit hook runs ESLint `--fix` and Prettier on staged files. CI
(`.github/workflows/ci.yml`) runs install → typecheck → contrast → lint → test → build on every push and PR.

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

| Library                                          | Used for                                                                                                             |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| **Lenis** (`SmoothScrollProvider`, `useLenis()`) | Smooth scrolling only. Driven by GSAP's ticker, so ScrollTrigger updates in the same frame. Off with reduced motion. |
| **GSAP** (`@/lib/gsap`)                          | Scroll-linked timelines, pinning, preloader, text reveals (SplitText), counters, DrawSVG.                            |
| **Motion** (`motion/react`)                      | Component state: hover/tap, menus, modals, layout animations, page transitions.                                      |
| **R3F** (`LazyCanvas`)                           | 3D scenes only.                                                                                                      |

Rules:

- Import GSAP only from `@/lib/gsap`, and create tweens and ScrollTriggers only inside `useGSAP()`.
  Wrap them in `createResponsiveMotion()` (`@/lib/motion`) so desktop, mobile and reduced-motion
  variants revert cleanly. Animate with `from()`/`fromTo()` so the natural DOM state is the final
  state, which is also what reduced-motion users see.
- Primitives live in `src/components/motion`: `SplitHeading`, `Reveal`, `ImageReveal`, `Counter`,
  `Parallax`, `Magnetic`, `TiltCard`, `Marquee`. `SectionHeading animate` uses `SplitHeading`.
- Every 3D scene goes through `<LazyCanvas fallback={…}>`. It shows the fallback on low-end devices
  (`useIsLowEnd`) and with reduced motion, loads three.js only near the viewport, pauses rendering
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
    layout/               Header, footer, nav
    preloader/            Intro preloader
    transitions/          Route transitions
    hero/                 Home hero
    three/                LazyCanvas, SceneCanvas, scenes/, shaders/ (glsl helper)
    sections/             Page sections
    cards/                Card components
    gallery/              Galleries / carousels
    donate/               Donation UI
    motion/               SmoothScrollProvider + motion primitives
    brand/                ChakraFlower, CuppedHands, Logo, ChakraSpinner, TricolourLine, Grain
      icons/              Programme category icons (chakra-flower style)
  lib/
    sanity/               Sanity client, queries, image helpers
    utils.ts              cn() and small helpers
    gsap.ts               GSAP + plugins (ScrollTrigger, SplitText, DrawSVG), registered once
    lenis.ts              Lenis options + header offset
    motion.ts             createResponsiveMotion (gsap.matchMedia: desktop/mobile/reduced)
    seo.ts                Site metadata helpers
    fonts.ts              next/font setup (Clash Display, Inter, Fraunces)
    motion-tokens.ts      Durations, easings, spring, stagger (mirrors CSS vars)
  hooks/                  useReducedMotion, useIsLowEnd, useIsTouch, useInView, useMediaQuery
  content/                Static content / copy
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
docs/                     Project documentation (master plan)
```
