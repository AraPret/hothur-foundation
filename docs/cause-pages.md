# Cause pages

How the five cause pages (`/causes/[slug]`) are built, and the rules every new page follows. The
finished pages are **Crimes Against Women**, **Acid Attack**, **Domestic Violence**, **Trafficking**
and **Child Marriage**. A cause without a custom story would get the default layout.

## Files

| Path                                      | What it is                                                                                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/(site)/causes/[slug]/page.tsx`   | The route: static params for the five slugs, `notFound()` for others, metadata, BreadcrumbList JSON-LD                                |
| `src/components/causes/CausePage.tsx`     | The shared layout: hero → story → support → more causes                                                                               |
| `src/components/causes/registry.ts`       | `loadCauseStory(slug)`: imports the cause's custom story on demand, so each page ships only its own                                   |
| `src/components/causes/stories/lazy/*`    | Per story, `<slug>.ts` (`next/dynamic` wrappers) over `<slug>.parts.ts`: one client chunk per cause page                              |
| `src/components/causes/registry-data.ts`  | Presentation settings per slug (`photo`, `hero`, `heroPhoto`, `story`, `quickExit`, `contactsFirst`) and their getters, `causeHref()` |
| `src/components/causes/CauseHero.tsx`     | Opening screen: photo backdrop, portrait beside the text, or typographic                                                              |
| `src/components/causes/CauseStory.tsx`    | Default long-form text: every paragraph of every section                                                                              |
| `src/components/causes/CauseStats.tsx`    | Every statistic, with Counter, label and full description; `StatItem` for one                                                         |
| `src/components/causes/CauseSupport.tsx`  | Donate, volunteer and confirmed contact details (`contactsFirst` puts contacts first)                                                 |
| `src/components/causes/QuickExit.tsx`     | "Leave this page": fixed link to a neutral site, `location.replace()` with JavaScript                                                 |
| `src/components/causes/CauseNav.tsx`      | Previous and next cause, looping from 05 to 01                                                                                        |
| `src/components/causes/CauseProgress.tsx` | Slim reading-progress bar (GSAP, not `motion/react`)                                                                                  |
| `src/components/causes/paragraph.tsx`     | `withEmphasis()`: quiet emphasis without changing any words                                                                           |
| `src/components/causes/PetalGlow.tsx`     | The brand's petal ring and accent glow, for causes without a suitable photograph                                                      |
| `src/components/causes/stories/*`         | Custom story sections and their parts (topic explorer, "1 in 3" figure)                                                               |
| `tests/unit/cause-pages.test.tsx`         | Server HTML (`prerender`, with `next/dynamic` mocked): every paragraph and statistic, cards, metadata, loop                           |
| `tests/e2e/causes.spec.ts`                | Cards open pages, the full journey, redirects, JSON-LD, not-found, reduced motion, overflow, axe                                      |

## Content rules

- **All copy comes from the content layer.** Pages read causes with `getCauses()` and contact
  details with `getSiteSettings()` (`src/lib/content.ts`). Never paste body copy into a component,
  not even to find a sentence: select by structure (`body[0]`, "the last paragraph of the
  introduction", "the paragraph containing the hero statistic's figure") or put the information in
  the content (see `emphasis` below).
- **Show everything.** Every paragraph of every `body` section and every entry of `stats` appears
  on the page, in full. No summaries, no "Read more", no text revealed only on hover, no
  paragraph shown twice. The unit test checks each paragraph word for word.
- **Never invent.** No facts, figures, quotes, stories, sources, phone numbers or helplines that
  are not in the content. A statistic without a `source` shows none.
- **New text is limited to short interface labels and section headings** (for example "Why this
  matters", "Next cause"). List any new label for approval when you hand in the page.
- **A paragraph may be shown sentence by sentence across sections** (Trafficking), split by
  structure (`splitSentences()`), never by wording. Mark each run with `data-part-of="<the
paragraph's position in the body, all sections flattened>"`: the unit test joins the runs in
  page order and expects the paragraph, and checks that no sentence appears twice outside the
  hero and the statistics.
- **Splitting or emphasising keeps the words and their order.** To emphasise a phrase, add it to
  the section's `emphasis` array in the content (also in Sanity, which checks the phrase exists in
  a paragraph); `withEmphasis()` wraps it where it already appears.
- **Titles.** The card shows `title`. The page's h1 is `pageTitle ?? title` (`causePageTitle()`).
- **Never render a TODO value.** Contacts go through `supportContacts()`, which drops anything that
  starts with `TODO`, is a `placeholder` or `needsVerification`. The helpline appears by itself
  once its number is set in the content.
- **Server HTML.** All content is in the server-rendered HTML and readable without JavaScript.
  Animations start from the final state (`gsap.from()`), so a failed script leaves the page whole.
- **Images.** Only use a cause's photo if `causeHasPhoto()` allows it. A `backdrop` photo with
  `heroPhoto` settings is framed separately for phones (`mobile`, across the top of the screen
  under the header, the text below it) and desktops (`desktop`, from `xl`, one screen tall, shaded
  only where the text sits); test that the face stays clear of the text, header and quick exit. `hero: 'portrait'` shows it
  whole beside the text (Acid Attack): no crop, no zoom, nothing over the face. `hero: 'inset'` is
  for a small file (Trafficking, 448 × 293px): a sharp frame beside the text, never wider than
  `image.width`, over the line network. `hero: 'frame'` is for a landscape photo whose edges matter
  (Child Marriage, 995 × 559px, her face at the top edge): shown whole and uncropped beside the text
  (above it on phones), never wider than `image.width`; the small parallax moves the frame, never
  the photo inside it. A photo of a person
  whose consent is not recorded keeps `consent: false` in the content (content:audit lists it);
  taking it down is `photo: false`, which leaves a complete typographic hero. A stand-in image that does not
  suit the subject (Crimes Against Women) is set to `photo: false` in `registry-data.ts`; the
  page then gets the typographic hero and its navigation tile shows the petal artwork, on every
  page.

## Tone

These pages are about real violence. They should be beautiful, calm and dignified.

- **Never:** blood, flames, dripping acid, shaking, glitch effects, flashing, alarm sounds, red
  alert colours, shock imagery, or animation that dramatises harm.
- **Movement explains, then settles.** A figure lights up once to show a proportion; text rises in
  once as it is reached. Nothing loops forever: the scroll cue plays three times and rests.
- Use the cause's accent colour with restraint: a glow, an edge, a figure. The background stays
  Ink-Navy or ivory.
- Prefer typography, space and the brand's chakra petals over illustrations of people or harm.

## Page structure

```
CauseProgress                      fixed, under the header
CauseHero        dark   #hero      breadcrumb · number · h1 · blurb · heroStat + source · scroll cue
Seam dark→light
Story            light … dark      custom (CAUSE_STORIES) or default:
                                     CauseStory  light  #story
                                     Seam light→dark
                                     CauseStats  dark   #stats
Seam dark→light
CauseSupport     light  #support   donate · volunteer · confirmed contacts
Seam light→dark
CauseNav         dark   #more-causes
Footer
```

Sections alternate dark and light, joined by `<Seam>`. **A story starts with `id="story"` (the
scroll cue's target), by default on a light section, and ends on a dark one**, and it must render
every paragraph and statistic of its cause. A story that needs another arc says so with `story:
{ starts, ends }` in `registry-data.ts` (Seam colours: `light`, `dark`, `sunken`, `elevated`);
`CausePage` then joins the hero and the support section to those backgrounds, and leaves out the
seam where the colours already match. Heading levels: h1 in the hero, h2 per section, h3 inside.

### Adding a custom story

1. Create `src/components/causes/stories/<Name>Story.tsx` taking `CauseStoryProps` (`{ cause,
araLumiere, initiatives }`: related content is fetched by the route and passed down, so a story
   never fetches). The story itself stays a server component.
2. Register it in `CAUSE_STORIES` (`registry.ts`); the route renders it through `loadCauseStory()`.
3. Import its client components (`'use client'` parts) from `stories/lazy/<slug>.ts`, never
   directly: add them to `<slug>.parts.ts` and wrap each with `next/dynamic` in `<slug>.ts`. All
   five pages share one route, so a direct import would ship on every cause page.
4. Use `CauseStats` for the statistics, or `StatItem` to place one in any section (it carries the
   `data-stat` marker the tests look for), and the parts below where they fit.
5. Extend the cause's block in `tests/unit/cause-pages.test.tsx` with what is specific to it.
   The shared tests already check every paragraph and statistic for all five pages. They render
   with `prerender` (`react-dom/static`), which waits for the lazy parts; `next/dynamic` is mocked
   with `React.lazy`, because under jsdom it would render nothing.

### Reusable parts

- `TopicExplorer`: headed sections side by side with a list of them. Desktop: a sticky list that
  marks the topic being read; click to scroll to it (focus moves to the topic's heading). Phones:
  a compact sticky row of links above normally stacked sections. Plain `#anchor` links, so it
  works without JavaScript.
- `OneInThree`: "1 in N" as N identical petals, one lighting up once; the figure caption (figure,
  label, source) is its text equivalent.
- `CauseStory` can be reused inside a custom story for any run of plain paragraphs.
- `HighlightOnEnter`: draws a soft highlighter stroke behind the `emphasis` phrases as the text
  arrives (CSS final state `.cause-highlight`).
- `ConvictionGrid`: "N out of M" as M dots in one SVG, a quick wave, then all but N dim. Decorative;
  the statistics beside it are its text. A ring follows the mouse (mouse only).
- `RecoveryLine`: a thin line beside text that draws violet → saffron with the scroll (no pin).
- `JoiningPetals`: the chakra flower's petals join around the core once.
- `FormsOfAbuse`: a paragraph beside its `emphasis` words set large. Each word comes into focus
  with the scroll (scrubbed; sharp once passed). On desktops, pointing at or focusing a word
  softly lights it in the paragraph (decorative; the words take focus on desktops only).
- `OpeningLines`: text between two hairlines that start short and close, then open outward once.
- `FillRing`: a thin ring filled to a percentage once; decorative, the statistic is beside it.
- `ShelterOutline`: a roof and walls drawn around the brand's cupped hands and a petal ring, then
  marker pills. Decorative. Paths with `pathLength` must not use `vector-effect:
non-scaling-stroke` (Chrome then leaves the line unfinished).
- `LineNetwork`: a seeded network of thin lines (server SVG, the same on every visit); `mobile`
  is the share phones keep. `NetworkDraw` draws its `[data-network-line]` paths on once (DrawSVG);
  in the hero, `CauseHeroMotion` does it.
- `TrapSentence`: one sentence whose `emphasis` phrases are routes, with threads (measured from
  the words' positions, desktop only) running to its last phrase, which is set apart in warm light
  that cools as the lines close into a grid. Scrubbed; a short CSS-sticky hold on desktops at least
  46rem tall (none with reduced motion); on phones three short lines above the phrase, nothing pinned.
- `WhyPoints`: a sentence with its `emphasis` phrases as points around it (three each side on
  desktops, wrapped below on phones). Pointing, focus or a tap lights the point's line and the
  word. The points are `<button aria-pressed>` only after hydration; in the server HTML they are
  aria-hidden labels.
- `OpenPetals`: a grid of lines that turns, drifts and fades as twelve open petals draw on, once.
- `useMeasured` (`stories/useMeasured.ts`): measures an element from 1024px up after hydration,
  fonts and resizes, for lines drawn between words. `useHydrated` is false in the server HTML.
- DrawSVG works on any path without `pathLength`; draw with `gsap.from(paths, { drawSVG: 0 })`
  so the server HTML is the drawn state.
- `Bloom`: the chakra petals as a flower with `open` of its petals open (the others folded against
  the core); opening eases by CSS, none with reduced motion. Decorative.
- `AgeLine`: a native range input over a scale with marked ages, opening a `Bloom`; status labels
  are plain text (the slider's `aria-valuetext` is the one announcement). The control appears only
  after hydration; the server HTML has the scale and a plain key of the marks.
- `ChildhoodPetals`: words as petals; `setApart` words are a dashed outline with a note. `losing`
  dims the shapes (never the words) with the scroll; `restored` brings them back once.
- `FractionCircle`: "n/d" as a circle in d equal parts, n filled; nothing counts.
- `PatternBreak`: parallel lines part and fade into an open `Bloom`, scrubbed by a later element
  (`trigger`), no pin.
- `OneInThree` takes `lit="last"` ("every third") and `caption={false}` (petals only, when a
  `StatItem` beside it carries the text).

### Safety on pages a person at risk may read

`quickExit: true` (Domestic Violence) adds `QuickExit`: a "Leave this page" link, first in the
page's tab order, fixed under the header on the right on phones and tablets (the floating Donate
pill and the cookie notice are at the bottom) and bottom right on desktops (no Donate pill there;
the cookie notice is bottom left). It is a plain link to `https://www.google.com`, so it works
without JavaScript; with it, `location.replace()` takes the page out of the tab's history so Back
does not return to it. It acts only on a deliberate click or Enter: no shortcut, no hover. Never
say that it clears the browser history. `contactsFirst: true` lists the phone and email before
the donate and volunteer buttons.

### Domestic Violence

Dark and enclosed at first, lighter and more open as it goes (`story: { starts: 'sunken', ends:
'light' }`). The content's `body` is four unheaded sections, so each carries its own `emphasis`;
`domesticViolenceParts()` reads them by position and statistic, never by wording:

| Section       | Background | What                                                                                                          |
| ------------- | ---------- | ------------------------------------------------------------------------------------------------------------- |
| `#hero`       | dark       | Framed photo, slow veil and violet light (`heroPhoto.reveal`); 92% with label and source                      |
| `#story`      | sunken     | `FormsOfAbuse`: paragraph 1 beside its `emphasis` words set large, the page's one short sticky part (desktop) |
| `#hidden`     | sunken     | Paragraphs 2 and 3, each in `OpeningLines`                                                                    |
| `#numbers`    | dark       | The paragraph with a statistic's figure; 92% counts, "3rd" as three petals (last lit), 14% as a `FillRing`    |
| `#root`       | elevated   | The next paragraphs as connected panels, `emphasis` highlighted in place                                      |
| `#safe-place` | light      | The last paragraph, its initiative hashtag linked to `/#initiatives`, `ShelterOutline` with its `emphasis`    |

The large words and the shelter's markers are the content's `emphasis` phrases (first letter
capitalised by CSS): change the words there, also in Sanity, where the document needs the same
four sections. An ordinal statistic (`suffix` st/nd/rd/th) is never counted up (`StatItem
animate={false}`).

### Acid Attack

`AcidAttackStory` splits the content by structure (`acidAttackParts()`): paragraph 1 with its
`emphasis` (#story), the hero's figure and the statistic citing it in the dot grid (#conviction, a
short CSS-sticky hold on desktops at least 46rem tall, none on phones or with reduced motion; the
page's one sticky part, so the recovery heading scrolls normally), paragraph 2 with the
statistic whose value it contains and every other statistic as a plain type panel (#hidden-scale),
the middle paragraphs beside `RecoveryLine` (#recovery), the last paragraph with `JoiningPetals`
(#skin-banking), then Ara Lumière (#ara-lumiere, dark). Anything that does not match still appears.

### Trafficking

How a promise of a better life becomes a trap, then the way out: a network of thin chakra-blue
lines, loose in the hero, closing into a grid in the middle, opening into petals at the end
(`story: { starts: 'dark', ends: 'light' }`). The content's `body` is two unheaded sections, one per
paragraph, each with its `emphasis`; `traffickingParts()` splits them into sentences by structure:

| Section    | Background | What                                                                                                      |
| ---------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `#hero`    | dark       | `hero: 'inset'`: the 448px photo in a sharp frame beside the text, line network behind; 80% and source    |
| `#story`   | dark       | Paragraph 1, sentences 1–2, set large; `emphasis` highlighted                                             |
| `#trap`    | dark       | The next sentence with `emphasis` (its last phrase is the promise, the others the routes), `TrapSentence` |
| `#control` | sunken     | The rest of paragraph 1: plain, still text. No motion, art, emphasis or cards                             |
| `#why`     | dark       | Paragraph 2, sentence 1, `WhyPoints` with the phrases it contains                                         |
| `#numbers` | dark       | First count large, the other counts as panels, percentages as 10 × 10 dot grids with a caption            |
| `#way-out` | light      | The rest of paragraph 2 (and any later paragraph), `emphasis` highlighted, `OpenPetals`                   |

Emphasis phrases are matched as whole words (`findPhrase()`: "war" is not the "war" in "towards").
In Sanity the document needs the same two sections. The 80% figure differs from the 71% on Crimes
Against Women: both stay as published, flagged with `needsVerification` (content:audit lists it).

### Child Marriage

Childhood as something worth protecting: a flower that must be allowed to open in its own time.
Tender and hopeful, never bridal, romantic or cute (no rings, music, wedding decoration, toys or
crying). Green accent. The age line is the one real interaction; everything else is quiet. The
content's `body` is three unheaded sections, one per paragraph; `childMarriageParts()` reads them
by position and splits paragraphs 2 and 3 into sentences by structure (`story: { starts: 'light',
ends: 'light' }`):

| Section     | Background | What                                                                                                    |
| ----------- | ---------- | ------------------------------------------------------------------------------------------------------- |
| `#hero`     | dark       | `hero: 'frame'`: the whole photo framed beside the text, gentle reveal, small parallax; 15 lakh, source |
| `#story`    | light      | Paragraph 1 in full, set large, its `emphasis` highlighted                                              |
| `#age-line` | dark       | Paragraph 2, sentence 1, then `AgeLine` (10–25, marks at 18 and 21; the flower is full only from 21)    |
| `#loses`    | light      | The rest of paragraph 2 beside `ChildhoodPetals` (its `emphasis`; `setApart` = a harm, not a right)     |
| `#numbers`  | dark       | 15 lakh counts; 1/3 as a `FractionCircle` (no count); 16% as a 10 × 10 dot grid; each with a caption    |
| `#pattern`  | light      | Paragraph 3: sentence 1 beside parallel lines, which break into a `Bloom` with sentence 2; petals back  |

The legal ages live in `AGE_LINE` (`child-marriage-parts.ts`); the unit test checks the sentence
still names each one ("18 years for girls"). The age line never asks the visitor's age and does
not move by itself. "India has the largest number of brides in the world" may mean "child brides":
kept as published, flagged with `needsVerification` (content:audit lists it). The photo's consent
is not recorded (`consent: false`); `photo: false` in `registry-data.ts` takes it down and leaves
the typographic hero. In Sanity the document needs the same three sections.

## Motion

- Reuse the primitives: `SplitHeading` (through `SectionHeading animate`), `Reveal`,
  `ImageReveal`, `Parallax`, `Counter`, plus `Section`, `SectionHeading` and `Seam`.
- Durations and easings come from `@/lib/motion-tokens` (`duration.draw`, `duration.linger`,
  `duration.ambient`, `gsapEase.out`, `gsapEase.drift`, `gsapEase.linear`…); new values go there,
  and into the matching `--duration-*` property in `globals.css` (a unit test keeps them in step).
  Scroll-scrubbed timelines keep plain numbers: there they are proportions, not seconds.
- Import GSAP only from `@/lib/gsap`. Create tweens and ScrollTriggers only inside `useGSAP`,
  wrapped in `createResponsiveMotion`, `createLazyMotion` or `createIdleMotion` (`@/lib/motion`).
  One-off reveals use `whenReached()` with a paused tween, never ScrollTrigger's `once`.
- No new packages, no WebGL, no `motion/react` (it adds ~55 KB to every page; that is why
  `CauseProgress` exists instead of `ReadingProgress`).
- **Reduced motion shows the final state.** Leave out the `reduced` branch for animations;
  position tracking that is not motion (the progress bar, the topic explorer's current topic)
  passes the same handler as `reduced` too.
- **Nothing important depends on hover.** Hover only adds polish (photo zoom, border glow).
- The hero rises in once: after the preloader on a full load, as the Tricolour Wipe covers the
  screen on a client navigation (`CauseHeroMotion`). Text is in the HTML from the first byte.
- The photo hero has a gentle desktop parallax (`speed` 6). No Ken Burns, no zoom loops. A
  framed photo (`heroPhoto`) has none, so the face never slides under the text; with `reveal` a
  navy veil lifts off it over 2.6s and a soft accent light comes up.
- Navigating between two cause pages: `PageEnter` scrolls to the top and fades the page in, the
  Tricolour Wipe plays (it follows the pathname from the root layout), and `useGSAP` reverts every
  ScrollTrigger. `CauseProgress` triggers on the page element, so the e2e leak check sees it.

## Layout and accessibility

- WCAG AA. Accent **text** uses `text-accent-fg`, which resolves to the AA-checked token of the
  theme it sits in (`data-accent` on the page, CSS in `globals.css`). The raw accent hex values
  (`--a1`, `--a2`, `ACCENT`) are for glows, edges and petals only. Run `pnpm check:contrast`.
- Keyboard: every link reachable, visible `focus-visible` rings, focus moves to the target of an
  in-page jump.
- Touch targets at least 44px (`min-h-11`, and `min-w-11` for short links such as the breadcrumb).
- Long-form paragraphs use `text-cause-body` (18px, 20px from `md`) at most `62ch` wide; the
  lead paragraph of a section keeps its larger size.
- Hero titles of three words or more keep their last two words together on desktops
  (`TitleWords` in `CauseHero`), so no single word is left on a line of its own.
- A next/previous tile shows the cause's photo only when it is at least `TILE_MIN_WIDTH` (800px)
  wide; a smaller photo would be upscaled, so the tile shows the petal artwork instead. A photo
  with the face off-centre sets `image.focus` (an `object-position`).
- `sizes` on hero photos follow the box they fill: a cropped (`object-cover`) photo needs more
  than `100vw` (box height × aspect ratio). Only the hero photo is preloaded.
- Reduced motion: scroll tracks that exist only for an animation collapse
  (`motion-reduce:!min-h-0`), so there is no empty gap.
- No sideways scrolling from 360px to 1920px: decorative art sits in sections with
  `overflow-clip` (not `hidden`, which would break `position: sticky`); long titles shrink to fit
  (`.cause-title`, from the longest word).
- Sticky elements sit under the header and follow it when it hides (`top-header-visible`, or
  `var(--header-visible-h)` in a `calc()`); the variable is defined on `[data-cause-page]` only.
- At most one short sticky part per page on desktops, none on phones.
- One h1 per page; breadcrumbs in a `nav[aria-label="Breadcrumb"]`; decorative SVG
  `aria-hidden`.

## Homepage cards

The whole card opens the cause page through the card's single CTA link, stretched over the card
with an `::after` (`static` on the link, `after:absolute after:inset-0` on the pseudo-element).
Do not wrap the article in a link or navigate with `onClick`. The link must never get a `scale`
or `transform` (not even `scale: 1` on `:active`): it would become the `::after`'s containing
block, the overlay would shrink to the button mid-click and the click would be lost. The pressed
state scales the article instead.

## Checks before handing in a page

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm check:contrast && pnpm build
pnpm exec playwright test tests/e2e/causes.spec.ts tests/e2e/sections.spec.ts
```

Then look at the page at 360, 390, 768, 1024, 1440 and 1920px, and with reduced motion, and run
Lighthouse on a production build (`npx --yes @lhci/cli@0.17.0 autorun`; the five cause URLs are in
`lighthouserc.json`).

## Addresses

- The old Wix addresses (`legacyPath` on each cause) redirect permanently (308) to the new pages
  (`next.config.ts`, from `src/content/causes.ts`).
- An unknown slug renders the not-found page with `noindex`. The status code stays 200 because the
  page streams before `notFound()` runs (documented Next.js behaviour); a hard 404 would need a
  proxy in front of `/causes/*`.
- `/causes` itself has no page yet (the footer and the mobile menu link to it).
