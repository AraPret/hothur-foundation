import { createClient, type SanityClient } from 'next-sanity';

import { isSanityConfigured, sanityApiVersion, sanityDataset, sanityProjectId } from './env';

let client: SanityClient | null = null;

/** The read client for published content. Only call it when `isSanityConfigured()`. */
export function getSanityClient(): SanityClient {
  if (!isSanityConfigured()) {
    throw new Error('Sanity is not configured: set NEXT_PUBLIC_SANITY_PROJECT_ID.');
  }
  client ??= createClient({
    projectId: sanityProjectId,
    dataset: sanityDataset,
    apiVersion: sanityApiVersion,
    useCdn: true,
    perspective: 'published',
  });
  return client;
}
