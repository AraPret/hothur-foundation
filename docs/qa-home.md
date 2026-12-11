# Homepage: quality checks

How to check the homepage by hand before a release. Tick each box and note the date, device and
browser. Run it on a production build (`pnpm build && pnpm start`), never on `pnpm dev`.

## What is already automated

| Check                                                               | Command                  |
| ------------------------------------------------------------------- | ------------------------ |
| Section order, headings, links, nothing unfinished published        | `pnpm e2e`               |
| axe (desktop and phone): no serious or critical problems            | `pnpm e2e`               |
| No sideways scrolling at 360, 390, 768, 1024, 1440 and 1920px       | `pnpm e2e`               |
| Title, description, sharing image, structured data, sitemap, robots | `pnpm e2e`               |
| Speed, accessibility, SEO scores                                    | CI (`lighthouserc.json`) |
| Colour contrast                                                     | `pnpm check:contrast`    |

Automated tools find only some accessibility problems, so the checks below still matter.
**Not yet done by a person:** everything from "Keyboard only" to "Real devices".

## Keyboard only

Unplug the mouse. The focus ring must be visible at every step.

- [ ] Load the page. **Tab** reaches "Skip intro"; **Enter** ends the intro. **Esc** also ends it.
- [ ] The first **Tab** after the intro reaches "Skip to content". **Enter** moves past the header.
- [ ] **Header:** **Enter** on a menu item opens its panel. **Tab** goes through its links. **Esc**
      closes it and returns to the item.
- [ ] **Search:** **Ctrl/Cmd + K** or the search button opens it. Arrow keys move, **Enter** opens,
      **Esc** closes and focus returns to the button.
- [ ] **Hero:** previous, next and pause buttons work. The thumbnails take one Tab stop; the arrow
      keys move between slides. The slides stop changing while focus is inside.
- [ ] **Causes:** tabbing through the cards brings each into view. Focus is never off-screen.
- [ ] **Latest programmes:** previous and next work; tabbing brings each card into view.
- [ ] **Donate:** **Tab** to the amounts, choose with the arrow keys. The Donate link follows the amount.
- [ ] **Footer:** every link can be reached. Focus is never trapped.
- [ ] **Phone menu** (window under 1024px): focus stays inside while open. **Esc** closes it and
      returns to the menu button.

## Screen readers

**NVDA + Firefox or Chrome (Windows)** and **VoiceOver + Safari (Mac, iPhone)**.

- [ ] The intro is announced once and does not repeat.
- [ ] Headings list (NVDA: **H** or **Insert + F7**; VoiceOver: **Ctrl + Option + U**): one level 1, then
      level 2 for each section, with no level skipped.
- [ ] Landmarks (NVDA: **D**): banner, navigation, main, content information.
- [ ] Section headings are read as whole phrases, not letter by letter or line by line.
- [ ] Figures are read once as the final value ("730+"), not while counting.
- [ ] **Hero:** "Go to slide 3: …" on each thumbnail, with the current one marked. Slides that change
      by themselves are not read out.
- [ ] **Recognition:** each headline is read once, though the strip repeats on screen.
- [ ] **Reach:** the three offices are read as a list. The 3D flower is silent.
- [ ] **Donate:** the amounts are read as a group with the selected one.
- [ ] Links that leave the site (Ara Lumière) say so.
- [ ] iPhone: swiping right goes through the page in visual order; nothing invisible takes focus.

## Reduced motion

Windows: Settings → Accessibility → Visual effects → Animation effects off.
iPhone: Settings → Accessibility → Motion → Reduce Motion. Reload the page.

- [ ] Intro: a still flower for under a second, then a quick fade.
- [ ] Hero: photos crossfade, and autoplay starts paused.
- [ ] All text and figures are there straight away: nothing slides, counts or flies in.
- [ ] Causes: a plain row to swipe, not pinned.
- [ ] Reach: the still flower, then the flat map with its pins. No 3D.
- [ ] Recognition: a still, wrapped list showing every headline.
- [ ] No parallax, tilting cards, light sweep or custom cursor.

## Real devices

Automated checks ran in Chromium, Firefox and WebKit (Safari's engine) at 390 and 1440px: no errors,
no hidden content, no sideways scrolling. WebKit on Windows is not the same as an iPhone.

| Device           | Browser | Widths     | Date | Result |
| ---------------- | ------- | ---------- | ---- | ------ |
| iPhone           | Safari  | 390        |      |        |
| Low-cost Android | Chrome  | 360        |      |        |
| iPad             | Safari  | 768, 1024  |      |        |
| Windows or Mac   | Chrome  | 1440, 1920 |      |        |
| Windows or Mac   | Firefox | 1440       |      |        |
| Windows          | Edge    | 1440       |      |        |
| Mac              | Safari  | 1440       |      |        |

On each:

- [ ] Scroll from top to bottom and back: no jumps, blank sections or stuck animation.
- [ ] iPhone: showing and hiding the address bar does not make the hero or Reach jump.
- [ ] Rotate the device: the layout follows.
- [ ] Switch tabs for a minute and come back: the slider and 3D continue; the phone is not hot.
- [ ] Every button is easy to hit with a thumb.
- [ ] Zoom to 200%: nothing is cut off.

## Speed

Targets: performance 90+, accessibility 100, best practices 95+, SEO 100, LCP under 2.5s, CLS under
0.05, TBT under 200ms.

Measured on 11 December 2026 (Lighthouse 13.8, phone simulation, production build, Windows laptop):

|                           | Target       | Result                                                         |                              |
| ------------------------- | ------------ | -------------------------------------------------------------- | ---------------------------- |
| Performance               | 90+          | 92–97 with the laptop quiet, 79–91 with other programs running | To confirm in CI             |
| Accessibility             | 100          | 100                                                            | Met                          |
| Best practices            | 95+          | 96                                                             | Met                          |
| SEO                       | 100          | 100                                                            | Met                          |
| LCP                       | under 2.5s   | 1.5s                                                           | Met                          |
| CLS                       | under 0.05   | 0                                                              | Met                          |
| TBT                       | under 200ms  | about 310ms quiet, 360–890ms busy                              | **Missed** (a warning in CI) |
| JavaScript at load (gzip) | under 180 KB | 261 KB                                                         | **Missed**                   |

JavaScript: React and Next.js alone take 144 KB and GSAP 49 KB, which is over the target before any
of the site's own code. It was about 330 KB before this pass. CI fails above 300 KB, to stop it growing.

**To repeat it:** `pnpm build`, then `npx --yes @lhci/cli@0.17.0 autorun`. On Windows, close other
programs first. Lighthouse cannot measure INP, which needs real visitors: check it in Search
Console after launch.
