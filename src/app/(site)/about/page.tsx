import type { Metadata } from 'next';

import { IntroSection } from '@/components/sections/IntroSection';
import { LeadershipSection } from '@/components/sections/LeadershipSection';
import { PageHero } from '@/components/sections/PageHero';
import { Seam } from '@/components/sections/Seam';
import { about } from '@/content/about';
import { withBlur } from '@/lib/blur';
import { getLeaders } from '@/lib/content';

export const metadata: Metadata = {
  title: 'About us',
  description: about.mission,
  alternates: { canonical: '/about' },
};

/** About us: who we are, then the people who lead the Foundation (full bios). */
export default async function AboutPage() {
  const leaders = await getLeaders();
  return (
    <>
      <PageHero
        eyebrow="About us"
        title={['HOTHUR', 'FOUNDATION']}
        highlight="FOUNDATION"
        description="Since 2011, carrying forward a family tradition of giving."
      />
      <Seam from="dark" to="light" />
      <IntroSection />
      <Seam from="light" to="dark" />
      <LeadershipSection leaders={withBlur(leaders)} full />
    </>
  );
}
