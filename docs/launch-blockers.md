# Launch blockers

What is still needed before the Hothur Foundation website can go live. Last updated 11 December 2026.

`pnpm content:audit` prints every open content item with its file. `pnpm content:audit --strict`
fails while any remain. Today: 6 to-do, 13 stand-ins, 23 facts to confirm, 29 photo consents.

Nothing on this list shows visitors invented content. Gaps are hidden or use a real photo from the
Foundation as a stand-in.

## 1. Needed from the Foundation: must have

| #   | What                                                                                                                                              | Why it blocks                                                                                                  | On the site today                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 1   | **Photo consent in writing** for 29 entries showing recognisable people. Most urgent: the acid attack survivor's portrait on the Acid Attack card | Survivors and children must not be shown without consent                                                       | **The photos are showing.** Replace or remove any without consent      |
| 2   | **PAN number**                                                                                                                                    | The old site shows 9 characters ("AABTH036F"), which is not a valid PAN. A wrong PAN breaks donors' 80G claims | PAN is marked for confirmation                                         |
| 3   | **12A and GST numbers**                                                                                                                           | 12A reads "DIT9 (E)", perhaps "DIT (E)". In the GST number, "I" may be "1"                                     | Marked for confirmation                                                |
| 4   | **Helpline number and hours**                                                                                                                     | People in danger will look for it                                                                              | Hidden until it is set                                                 |
| 5   | **Kulsum Shadab Wahab's quote**: sign-off                                                                                                         | Taken word for word from the old About page                                                                    | Showing                                                                |
| 6   | **Survivors' names in programme titles**: consent to publish                                                                                      | Names of patients and students appear in the titles                                                            | Showing, as on the old site                                            |
| 7   | **Statistics: sources** for 228, 92%, 80% and 15 lakh                                                                                             | Only "1 in 3" names an outside source (UN)                                                                     | No source shown; "1 in 3" credits the UN data report                   |
| 8   | **Real logo file**                                                                                                                                | The logo, favicon and app icons are placeholders                                                               | Save as `brand/hothur-logo-source.png`, then run `pnpm logo`           |
| 9   | **Map of India**: approval                                                                                                                        | An incorrect boundary is an offence in India                                                                   | Drawn from official boundaries; source in `scripts/build-india-map.ts` |
| 10  | **Phone number** +91…: confirm it takes voice calls                                                                                               | The old site calls it both "Phone" and "Fax"                                                                   | Showing as a phone                                                     |

## 2. Needed from the Foundation: content

- [ ] **Hero slides 4–13.** Ten original slides were not captured. Ten real photos stand in for them.
- [ ] **Crime Against Women photo.** The card uses a hero photo.
- [ ] **Ara Lumière photo.** The old site has only a marble texture.
- [ ] **Partners.** Names were read off the logos, and there are no links. Confirm: Meer Foundation,
      Smile Foundation, Save the Children, Sri Chamarajendra Zoological Gardens, proVISION ASIA,
      Camera Nazionale della Moda Italiana.
- [ ] **Testimonials.** None yet, so the Voices section does not appear. Real ones need written consent.
- [ ] **Programmes #1–#192.** The homepage shows the latest eight (#200–#193, with real titles). The
      rest must be moved from the old site.
- [ ] **Awards.** The old Awards page has 23 photos with no captions. Match each to its award.
- [ ] **Press.** About 90 items; the first 12 headlines are shown. Choose which to feature.
- [ ] **Office locations.** Map pins are approximate for Bengaluru, Bellary and Hospet.
- [ ] **New wording to approve:** "Listen · Empower · Rebuild", the Reach captions, the Causes
      introduction, the section headings and the search/sharing description.
- [ ] **Footer columns, page addresses and cause colours** to approve.

## 3. Technical: before going live

- [ ] **Master plan missing.** `docs/HOTHUR_WEBSITE_MASTER_PLAN.md` was never added. The build
      followed the prompts; check it against the plan.
- [ ] **Other pages.** Built: the homepage, About, Ara Lumière and the five cause pages. **Every
      other link gives "page not found"**, including **Donate** (`/get-involved/donate`), Volunteer,
      Contact, Partner, `/causes` (footer and mobile menu "All causes"), the initiatives, the
      programmes, media (awards, press, albums), approvals and the legal pages. Add each page to
      `src/app/sitemap.ts` as it is built.
- [ ] **Donations.** Razorpay (payments) and Resend (email) are for a later phase.
- [ ] **Legal pages:** privacy, terms, refunds, cookies. Payment providers require them.
- [ ] **`NEXT_PUBLIC_SITE_URL`** must be the real address on the host, or sharing images, the sitemap
      and search data point to `localhost`.
- [ ] **Photos are loaded from the old Wix site.** Move them before that site is closed.
- [ ] **Redirects** from the old site's addresses (such as `/contact-8`) to the new ones. **Done for
      the five cause pages** (permanent 308 from each `legacyPath`, tested); the other pages remain.
- [ ] **Sanity (CMS)**, if staff will edit the site: create the project and enter the content.
- [ ] **Real devices.** Do the checks in [qa-home.md](qa-home.md) on an iPhone, a low-cost Android
      phone, and with a screen reader. These have not been done yet.
- [ ] **JavaScript size.** The target was 180 KB; see [qa-home.md](qa-home.md#speed) for the result.
