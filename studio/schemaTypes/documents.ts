import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list';
import { defineArrayMember, defineField, defineType } from 'sanity';

import { flagFields, groups, imageField, orderField, paragraphs, slugField } from './shared';

const legacyPath = defineField({
  name: 'legacyPath',
  title: 'Legacy Wix path',
  type: 'string',
  description: 'The old URL path, used for 301 redirects.',
  group: 'checklist',
});

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  groups,
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'legalName', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'founded', type: 'number', validation: (r) => r.required().integer() }),
    defineField({ name: 'tagline', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 3,
      validation: (r) => r.required().max(300),
    }),
    defineField({ name: 'url', type: 'url', validation: (r) => r.required() }),
    defineField({ name: 'email', type: 'email', validation: (r) => r.required() }),
    defineField({
      name: 'phones',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'phone',
          fields: [
            defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
            defineField({
              name: 'e164',
              title: 'Number (E.164)',
              type: 'string',
              validation: (r) =>
                r.required().regex(/^\+\d{8,15}$/, { name: 'E.164, e.g. +918022343741' }),
            }),
            defineField({ name: 'display', type: 'string', validation: (r) => r.required() }),
            ...flagFields.map((f) => ({ ...f, group: undefined })),
          ],
        }),
      ],
    }),
    defineField({
      name: 'helplines',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'helpline',
          fields: [
            defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'number', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'hours', type: 'string' }),
            ...flagFields.map((f) => ({ ...f, group: undefined })),
          ],
        }),
      ],
    }),
    defineField({
      name: 'socials',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'socialLink',
          fields: [
            defineField({
              name: 'platform',
              type: 'string',
              options: { list: ['instagram', 'x', 'facebook', 'youtube'] },
              validation: (r) => r.required(),
            }),
            defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'handle', type: 'string' }),
            defineField({ name: 'href', type: 'url', validation: (r) => r.required() }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'stats',
      title: 'Headline stats',
      type: 'array',
      of: [defineArrayMember({ type: 'stat' })],
      validation: (r) => r.max(4),
    }),
  ],
});

export const office = defineType({
  name: 'office',
  title: 'Office',
  type: 'document',
  groups,
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    slugField('name'),
    defineField({
      name: 'kind',
      type: 'string',
      options: { list: ['registered', 'regional'], layout: 'radio' },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'addressLines',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      validation: (r) => r.required().min(1),
    }),
    defineField({ name: 'city', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'postalCode',
      type: 'string',
      validation: (r) => r.required().regex(/^\d{6}$/, { name: 'six-digit PIN code' }),
    }),
    defineField({ name: 'district', type: 'string' }),
    defineField({
      name: 'region',
      type: 'string',
      initialValue: 'Karnataka',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'country',
      type: 'string',
      initialValue: 'India',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'location', type: 'geopoint', validation: (r) => r.required() }),
    orderField,
    ...flagFields,
  ],
});

export const registration = defineType({
  name: 'registration',
  title: 'Registration',
  type: 'document',
  groups,
  fields: [
    defineField({
      name: 'code',
      type: 'string',
      options: { list: ['12a', '80g', 'fcra', 'darpan', 'gst', 'iec', 'pan', 'tan'] },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'value', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'reference', title: 'Full certificate reference', type: 'string' }),
    defineField({ name: 'issuer', type: 'string' }),
    defineField({ name: 'date', type: 'date' }),
    defineField({
      name: 'variants',
      title: 'Other spellings seen',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      group: 'checklist',
    }),
    orderField,
    ...flagFields,
  ],
  preview: { select: { title: 'label', subtitle: 'value' } },
});

export const heroSlide = defineType({
  name: 'heroSlide',
  title: 'Hero slide',
  type: 'document',
  groups,
  // Drag-and-drop order in the Studio; the site reads `orderRank`.
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: 'heroSlide' }),
    defineField({ name: 'eyebrow', type: 'string', validation: (r) => r.required().max(40) }),
    defineField({ name: 'headline', type: 'string', validation: (r) => r.required().max(40) }),
    defineField({
      name: 'highlightWord',
      title: 'Highlight word',
      type: 'string',
      description: 'One word from the headline, shown in saffron.',
      validation: (r) =>
        r.required().custom((word, context) => {
          const headline = (context.document as { headline?: string })?.headline ?? '';
          return typeof word === 'string' && headline.includes(word)
            ? true
            : 'Must be a word that appears in the headline.';
        }),
    }),
    defineField({
      name: 'subline',
      type: 'text',
      rows: 2,
      validation: (r) => r.required().max(200),
    }),
    defineField({
      name: 'cta',
      title: 'Call to action',
      type: 'cta',
      validation: (r) => r.required(),
    }),
    imageField({ name: 'image', title: 'Image', people: true }),
    ...flagFields,
  ],
  preview: { select: { title: 'headline', subtitle: 'eyebrow', media: 'image' } },
});

export const cause = defineType({
  name: 'cause',
  title: 'Cause',
  type: 'document',
  groups,
  fields: [
    defineField({
      name: 'title',
      description: 'Shown on the homepage card.',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'pageTitle',
      title: 'Page title',
      description: 'The heading of the cause page, if it differs from the card title.',
      type: 'string',
    }),
    slugField(),
    defineField({
      name: 'accent',
      type: 'string',
      options: { list: ['saffron', 'violet', 'chakra', 'green', 'saffron-violet'] },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'blurb', type: 'text', rows: 3, validation: (r) => r.required().max(320) }),
    defineField({
      name: 'heroStat',
      title: 'Homepage stat',
      type: 'stat',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'stats', type: 'array', of: [defineArrayMember({ type: 'stat' })] }),
    defineField({
      name: 'body',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'causeSection',
          fields: [
            defineField({ name: 'heading', type: 'string' }),
            paragraphs('paragraphs', 'Paragraphs'),
            defineField({
              name: 'emphasis',
              title: 'Quiet emphasis',
              description:
                'Phrases to emphasise. Each must be copied word for word from one of the paragraphs.',
              type: 'array',
              of: [defineArrayMember({ type: 'string' })],
              validation: (r) =>
                r.custom((phrases: string[] | undefined, context) => {
                  const section = context.parent as { paragraphs?: string[] } | undefined;
                  const missing = (phrases ?? []).find(
                    (phrase) => !section?.paragraphs?.some((p) => p.includes(phrase)),
                  );
                  return missing ? `Not found in the paragraphs: “${missing}”` : true;
                }),
            }),
            defineField({
              name: 'setApart',
              title: 'Set apart',
              description:
                'Emphasis phrases the page shows differently from the others (Child Marriage: a harm listed among rights). Each must also be in Quiet emphasis.',
              type: 'array',
              of: [defineArrayMember({ type: 'string' })],
              validation: (r) =>
                r.custom((phrases: string[] | undefined, context) => {
                  const section = context.parent as { emphasis?: string[] } | undefined;
                  const missing = (phrases ?? []).find((p) => !section?.emphasis?.includes(p));
                  return missing ? `Not in Quiet emphasis: “${missing}”` : true;
                }),
            }),
          ],
          preview: {
            select: { title: 'heading' },
            prepare: ({ title }) => ({ title: title ?? 'Introduction' }),
          },
        }),
      ],
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: 'cta',
      title: 'Call to action',
      type: 'cta',
      validation: (r) => r.required(),
    }),
    imageField({ name: 'image', title: 'Image', people: true }),
    legacyPath,
    orderField,
    ...flagFields,
  ],
  preview: { select: { title: 'title', media: 'image' } },
});

export const initiative = defineType({
  name: 'initiative',
  title: 'Initiative',
  type: 'document',
  groups,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'Hashtag form, e.g. #HothurEmpowers.',
      validation: (r) => r.required().regex(/^#\w+$/, { name: 'hashtag' }),
    }),
    slugField(),
    paragraphs('summary', 'Homepage summary'),
    defineField({ name: 'keyFigure', title: 'Homepage key figure', type: 'string' }),
    defineField({ name: 'stats', type: 'array', of: [defineArrayMember({ type: 'stat' })] }),
    defineField({
      name: 'cta',
      title: 'Call to action',
      type: 'cta',
      validation: (r) => r.required(),
    }),
    imageField({ name: 'image', title: 'Image', people: true }),
    legacyPath,
    orderField,
    ...flagFields,
  ],
  preview: { select: { title: 'title', media: 'image' } },
});

export const programme = defineType({
  name: 'programme',
  title: 'Programme',
  type: 'document',
  groups,
  fields: [
    defineField({
      name: 'number',
      type: 'number',
      description: 'Running number (#200 is the latest on the legacy site).',
      validation: (r) => r.required().integer().positive(),
    }),
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    slugField(),
    defineField({
      name: 'date',
      type: 'string',
      description: 'YYYY-MM',
      validation: (r) => r.required().regex(/^\d{4}-(0[1-9]|1[0-2])$/, { name: 'YYYY-MM' }),
    }),
    defineField({
      name: 'dateLabel',
      title: 'Date label',
      type: 'string',
      description: 'e.g. July 2025',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'images',
      type: 'array',
      group: 'media',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: imageField({ name: 'image', title: 'Image', people: true }).fields,
        }),
      ],
      validation: (r) => r.required().min(1),
    }),
    legacyPath,
    ...flagFields,
  ],
  orderings: [
    { title: 'Newest first', name: 'numberDesc', by: [{ field: 'number', direction: 'desc' }] },
  ],
  preview: {
    select: { number: 'number', title: 'title', subtitle: 'dateLabel', media: 'images.0' },
    prepare: ({ number, title, subtitle, media }) => ({
      title: `#${number} ${title}`,
      subtitle,
      media,
    }),
  },
});

export const leader = defineType({
  name: 'leader',
  title: 'Leader',
  type: 'document',
  groups,
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    slugField('name'),
    defineField({ name: 'title', title: 'Role', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'subhead', type: 'string', validation: (r) => r.required() }),
    paragraphs('bio', 'Biography'),
    defineField({
      name: 'quote',
      type: 'text',
      rows: 2,
      description: 'Verbatim only. Never paraphrase or invent a quote.',
    }),
    defineField({
      name: 'quoteSource',
      title: 'Quote source',
      type: 'url',
      validation: (r) =>
        r.custom((source, context) =>
          (context.document as { quote?: string })?.quote && !source
            ? 'Record where the quote was published.'
            : true,
        ),
    }),
    imageField({ name: 'photo', title: 'Photo', people: true }),
    orderField,
    ...flagFields,
  ],
  preview: { select: { title: 'name', subtitle: 'title', media: 'photo' } },
});

export const award = defineType({
  name: 'award',
  title: 'Award',
  type: 'document',
  groups,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'year',
      type: 'number',
      validation: (r) => r.integer().min(2000).max(2100),
    }),
    imageField({ name: 'image', title: 'Image', people: true, required: false }),
    orderField,
    ...flagFields,
  ],
  preview: { select: { title: 'title', subtitle: 'year', media: 'image' } },
});

export const pressItem = defineType({
  name: 'pressItem',
  title: 'Press item',
  type: 'document',
  groups,
  fields: [
    defineField({ name: 'headline', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'lang',
      title: 'Language',
      type: 'string',
      description: 'BCP 47 tag if not English, e.g. gu, hi.',
    }),
    defineField({ name: 'publication', type: 'string' }),
    defineField({ name: 'href', title: 'Link', type: 'url' }),
    imageField({ name: 'image', title: 'Clipping', people: true, required: false }),
    orderField,
    ...flagFields,
  ],
  preview: { select: { title: 'headline', subtitle: 'publication', media: 'image' } },
});

export const album = defineType({
  name: 'album',
  title: 'Photo album',
  type: 'document',
  groups,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    slugField(),
    imageField({ name: 'cover', title: 'Cover', people: true }),
    legacyPath,
    orderField,
    ...flagFields,
  ],
  preview: { select: { title: 'title', media: 'cover' } },
});

export const partner = defineType({
  name: 'partner',
  title: 'Partner',
  type: 'document',
  groups,
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'href', title: 'Website', type: 'url' }),
    imageField({ name: 'logo', title: 'Logo' }),
    orderField,
    ...flagFields,
  ],
  preview: { select: { title: 'name', media: 'logo' } },
});

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  groups,
  fields: [
    defineField({
      name: 'quote',
      type: 'text',
      rows: 4,
      description: 'The person’s own words, verbatim. Never write or paraphrase a testimonial.',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'role', type: 'string' }),
    imageField({ name: 'photo', title: 'Photo', people: true, required: false }),
    defineField({
      name: 'consent',
      title: 'Written consent to publish',
      type: 'boolean',
      description: 'The site only shows testimonials with consent ticked.',
      initialValue: false,
      validation: (r) => r.required(),
    }),
    orderField,
    ...flagFields,
  ],
  preview: { select: { title: 'name', subtitle: 'quote', media: 'photo' } },
});

export const araLumiere = defineType({
  name: 'araLumiere',
  title: 'Ara Lumière',
  type: 'document',
  groups,
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'intro', type: 'text', rows: 2, validation: (r) => r.required() }),
    paragraphs('paragraphs', 'Paragraphs'),
    defineField({ name: 'href', title: 'Website', type: 'url', validation: (r) => r.required() }),
    imageField({ name: 'image', title: 'Image' }),
    ...flagFields,
  ],
});

/** Documents with exactly one instance; the desk structure opens them directly. */
export const singletonTypes = new Set(['siteSettings', 'araLumiere']);
