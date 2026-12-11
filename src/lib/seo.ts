import type { Metadata } from 'next';

export const SITE_NAME = 'Hothur Foundation';
export const SITE_TAGLINE = 'Every Hand Lifts a Life';
/** Under 155 characters, so search results show all of it. */
export const SITE_DESCRIPTION =
  'Since 2011 Hothur Foundation has uplifted the economically backward with education, medical aid and care for acid attack survivors across India.';

export function getSiteUrl(): URL {
  return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000');
}

export const defaultMetadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
};
