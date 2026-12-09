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

| Script           | What it does                                  |
| ---------------- | --------------------------------------------- |
| `pnpm dev`       | Start the dev server (Turbopack)              |
| `pnpm build`     | Production build                              |
| `pnpm start`     | Serve the production build                    |
| `pnpm lint`      | ESLint                                        |
| `pnpm typecheck` | `next typegen` (route types) + `tsc --noEmit` |
| `pnpm format`    | Prettier write (`format:check` to verify)     |
| `pnpm test`      | Vitest unit tests (`test:watch` for watch)    |
| `pnpm e2e`       | Playwright e2e tests (starts the dev server)  |

First-time e2e setup: `pnpm exec playwright install chromium`.

A Husky pre-commit hook runs ESLint `--fix` and Prettier on staged files. CI
(`.github/workflows/ci.yml`) runs install → typecheck → lint → test → build on every push and PR.

## Folder structure

```
src/
  app/
    layout.tsx            Root <html>/<body>, fonts, global metadata
    globals.css           Tailwind v4 + shadcn theme tokens
    (site)/
      layout.tsx          Site chrome (header/footer/providers)
      template.tsx        Per-navigation wrapper (page transitions)
      page.tsx            Home
  components/
    ui/                   shadcn/ui primitives
    layout/               Header, footer, nav
    preloader/            Intro preloader
    transitions/          Route transitions
    hero/                 Home hero
    three/                R3F scenes and 3D pieces
    sections/             Page sections
    cards/                Card components
    gallery/              Galleries / carousels
    donate/               Donation UI
    motion/               Reusable motion primitives
    brand/                Logo, brand marks
  lib/
    sanity/               Sanity client, queries, image helpers
    utils.ts              cn() and small helpers
    gsap.ts               GSAP + plugin registration (import gsap from here)
    lenis.ts              Lenis smooth-scroll options
    seo.ts                Site metadata helpers
  hooks/                  Custom React hooks
  content/                Static content / copy
  styles/                 Additional stylesheets
public/
  brand/                  Logos, favicons
  images/                 Static images
tests/
  unit/                   Vitest tests
  e2e/                    Playwright tests
docs/                     Project documentation (master plan)
```
