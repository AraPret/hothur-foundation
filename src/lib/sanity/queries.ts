import { defineQuery } from 'next-sanity';

/**
 * GROQ queries. Each projects Sanity documents into the exact shapes in
 * `src/content/types.ts`, so pages never know which source they read.
 */

/** Projects an image field (with `alt` and `consent` fields) into a ContentImage. */
const IMAGE = `{
  "src": asset->url,
  alt,
  consent,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height
}`;

/** Launch-checklist flags shared by every document. */
const FLAGS = `placeholder, needsVerification, note`;

const STAT = `{ value, label, description, prefix, suffix, decimals, format, display, source }`;

export const siteSettingsQuery = defineQuery(`*[_type == "siteSettings"][0]{
  name, legalName, founded, tagline, description, url, email,
  phones[]{ label, e164, display, ${FLAGS} },
  helplines[]{ label, number, hours, ${FLAGS} },
  "offices": *[_type == "office"] | order(order asc){
    "id": slug.current, name, kind, addressLines, city, postalCode, district, region, country,
    "lat": location.lat, "lng": location.lng, ${FLAGS}
  },
  socials[]{ platform, label, handle, href },
  "registrations": *[_type == "registration"] | order(order asc){
    "id": code, label, value, reference, issuer, date, variants, ${FLAGS}
  },
  stats[]${STAT}
}`);

export const heroSlidesQuery = defineQuery(`*[_type == "heroSlide"] | order(orderRank){
  "id": _id, eyebrow, headline, highlightWord, subline,
  cta{ label, href }, image${IMAGE}, ${FLAGS}
}`);

export const causesQuery = defineQuery(`*[_type == "cause"] | order(order asc){
  "slug": slug.current, title, pageTitle, accent, blurb,
  heroStat${STAT}, stats[]${STAT},
  body[]{ heading, paragraphs, emphasis, setApart },
  cta{ label, href }, image${IMAGE}, legacyPath, ${FLAGS}
}`);

export const initiativesQuery = defineQuery(`*[_type == "initiative"] | order(order asc){
  "slug": slug.current, title, summary, keyFigure, stats[]${STAT},
  cta{ label, href }, image${IMAGE}, legacyPath, ${FLAGS}
}`);

export const latestProgrammesQuery =
  defineQuery(`*[_type == "programme"] | order(number desc)[0...$limit]{
  number, "slug": slug.current, title, category, date, dateLabel, images[]${IMAGE}, legacyPath, ${FLAGS}
}`);

export const leadersQuery = defineQuery(`*[_type == "leader"] | order(order asc){
  "id": slug.current, name, title, subhead, bio, quote, quoteSource, photo${IMAGE}, ${FLAGS}
}`);

export const awardsQuery = defineQuery(`*[_type == "award"] | order(order asc){
  title, year, image${IMAGE}, ${FLAGS}
}`);

export const pressQuery = defineQuery(`*[_type == "pressItem"] | order(order asc){
  headline, lang, publication, href, image${IMAGE}, ${FLAGS}
}`);

export const albumsQuery = defineQuery(`*[_type == "album"] | order(order asc){
  "slug": slug.current, title, cover${IMAGE}, legacyPath, ${FLAGS}
}`);

export const partnersQuery = defineQuery(`*[_type == "partner"] | order(order asc){
  name, href, logo${IMAGE}, ${FLAGS}
}`);

export const araLumiereQuery = defineQuery(`*[_type == "araLumiere"][0]{
  name, intro, paragraphs, href, image${IMAGE}, ${FLAGS}
}`);

export const testimonialsQuery =
  defineQuery(`*[_type == "testimonial" && consent == true] | order(order asc){
  quote, name, role, photo${IMAGE}, consent, ${FLAGS}
}`);
