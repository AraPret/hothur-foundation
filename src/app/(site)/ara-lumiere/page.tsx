import type { Metadata } from 'next';

import { AraLumiereFeature } from '@/components/sections/AraLumiereFeature';
import { withBlur } from '@/lib/blur';
import { getAraLumiere } from '@/lib/content';

export async function generateMetadata(): Promise<Metadata> {
  const ara = await getAraLumiere();
  return {
    title: ara.name,
    description: ara.intro,
    alternates: { canonical: '/ara-lumiere' },
  };
}

/** Ara Lumière: Hothur Foundation's initiative for acid attack survivors. */
export default async function AraLumierePage() {
  const ara = await getAraLumiere();
  return <AraLumiereFeature araLumiere={withBlur(ara)} headingAs="h1" />;
}
