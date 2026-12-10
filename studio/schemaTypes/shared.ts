import { defineArrayMember, defineField, defineType, type FieldGroupDefinition } from 'sanity';

/**
 * Building blocks shared by every document. Field names and shapes mirror
 * `src/content/types.ts` in the website; the GROQ queries in `src/lib/sanity/queries.ts`
 * project these documents into those types.
 */

export const groups: FieldGroupDefinition[] = [
  { name: 'content', title: 'Content', default: true },
  { name: 'media', title: 'Media' },
  { name: 'checklist', title: 'Launch checklist' },
];

/** Launch-checklist flags, mirroring the website's `pnpm content:audit`. */
export const flagFields = [
  defineField({
    name: 'placeholder',
    title: 'Placeholder',
    description: 'Stand-in content that must be replaced before launch.',
    type: 'boolean',
    initialValue: false,
    group: 'checklist',
  }),
  defineField({
    name: 'needsVerification',
    title: 'Needs verification',
    description: 'The source is ambiguous or inconsistent. Explain in the note.',
    type: 'boolean',
    initialValue: false,
    group: 'checklist',
  }),
  defineField({
    name: 'note',
    title: 'Note',
    type: 'text',
    rows: 2,
    group: 'checklist',
    validation: (rule) =>
      rule.custom((note, context) => {
        const doc = context.document as { placeholder?: boolean; needsVerification?: boolean };
        return (doc?.placeholder || doc?.needsVerification) && !note
          ? 'Explain what is still to do.'
          : true;
      }),
  }),
];

/** Sort order for documents that are not drag-and-drop ordered. */
export const orderField = defineField({
  name: 'order',
  title: 'Order',
  type: 'number',
  description: 'Lower numbers come first.',
  validation: (rule) => rule.integer().min(0),
});

interface ImageFieldOptions {
  name: string;
  title: string;
  /** Photos of identifiable people get a publishing-consent checkbox. */
  people?: boolean;
  required?: boolean;
  group?: string;
}

/** An image with required alt text, and a consent checkbox when people are shown. */
export function imageField({
  name,
  title,
  people = false,
  required = true,
  group = 'media',
}: ImageFieldOptions) {
  return defineField({
    name,
    title,
    type: 'image',
    group,
    options: { hotspot: true },
    fields: [
      defineField({
        name: 'alt',
        title: 'Alt text',
        type: 'string',
        description: 'Describe the image for people who cannot see it. Required.',
        validation: (rule) => rule.required().min(5).max(250),
      }),
      ...(people
        ? [
            defineField({
              name: 'consent',
              title: 'Publishing consent recorded',
              type: 'boolean',
              description:
                'Tick only when written consent from the people shown is on file. Survivors must never be shown without it.',
              initialValue: false,
              validation: (rule) =>
                rule
                  .custom((consent) =>
                    consent === true
                      ? true
                      : 'Consent is not recorded for the people in this photo.',
                  )
                  .warning(),
            }),
          ]
        : []),
    ],
    validation: (rule) => (required ? rule.required() : rule),
  });
}

export const cta = defineType({
  name: 'cta',
  title: 'Call to action',
  type: 'object',
  fields: [
    defineField({ name: 'label', type: 'string', validation: (rule) => rule.required().max(30) }),
    defineField({
      name: 'href',
      title: 'Link',
      type: 'string',
      description: 'A site path such as /donate, or a full https:// URL.',
      validation: (rule) =>
        rule
          .required()
          .custom((href) =>
            typeof href === 'string' && (href.startsWith('/') || href.startsWith('https://'))
              ? true
              : 'Use a site path starting with / or an https:// URL.',
          ),
    }),
  ],
});

export const stat = defineType({
  name: 'stat',
  title: 'Statistic',
  type: 'object',
  fields: [
    defineField({ name: 'value', type: 'number', validation: (rule) => rule.required() }),
    defineField({ name: 'label', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'description', type: 'text', rows: 2 }),
    defineField({ name: 'prefix', type: 'string', description: 'e.g. ₹ or "Since "' }),
    defineField({ name: 'suffix', type: 'string', description: 'e.g. +, %, M+, " lakh"' }),
    defineField({
      name: 'decimals',
      type: 'number',
      validation: (rule) => rule.integer().min(0).max(2),
    }),
    defineField({
      name: 'format',
      type: 'string',
      options: { list: ['indian', 'international', 'plain'], layout: 'radio' },
      initialValue: 'indian',
    }),
    defineField({
      name: 'display',
      title: 'Display text',
      type: 'string',
      description: 'The number as plain text, e.g. "10.5M+".',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'source', type: 'string', description: 'Who published the figure.' }),
  ],
  preview: { select: { title: 'display', subtitle: 'label' } },
});

export const paragraphs = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [defineArrayMember({ type: 'text', rows: 4 })],
    validation: (rule) => rule.required().min(1),
  });

export const slugField = (source = 'title') =>
  defineField({
    name: 'slug',
    type: 'slug',
    options: { source, maxLength: 96 },
    validation: (rule) => rule.required(),
  });
