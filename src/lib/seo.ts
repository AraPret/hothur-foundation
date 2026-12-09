import type { Metadata } from 'next';

export const SITE_NAME = 'Hothur Foundation';
export const SITE_TAGLINE = 'Every Hand Lifts a Life';
// TODO(§1.1): replace with the exact mission statement from the master plan.
export const SITE_DESCRIPTION =
  'Hothur Foundation works to lift lives through education, healthcare and community support — because every hand that helps lifts a life.';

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
