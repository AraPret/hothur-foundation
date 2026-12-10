import { HeroSlider } from '@/components/hero/HeroSlider';
import { CausesScroller } from '@/components/sections/CausesScroller';
import { ImpactStats } from '@/components/sections/ImpactStats';
import { InitiativesSection } from '@/components/sections/InitiativesSection';
import { IntroSection } from '@/components/sections/IntroSection';
import { ReachSection } from '@/components/sections/ReachSection';
import { getCauses, getHeroSlides, getInitiatives, getSiteSettings } from '@/lib/content';

export default async function HomePage() {
  const [slides, site, causes, initiatives] = await Promise.all([
    getHeroSlides(),
    getSiteSettings(),
    getCauses(),
    getInitiatives(),
  ]);
  const figure = (label: string) => site.stats.find((s) => s.label === label)?.display ?? '';

  return (
    <>
      <HeroSlider slides={slides} />
      <ImpactStats stats={site.stats} />
      <IntroSection />
      <CausesScroller causes={causes} />
      <InitiativesSection initiatives={initiatives} />
      <ReachSection
        offices={site.offices}
        programmes={figure('Programmes')}
        beneficiaries={figure('Beneficiaries')}
      />
    </>
  );
}
