import { HeroSlider } from '@/components/hero/HeroSlider';
import { ImpactStats } from '@/components/sections/ImpactStats';
import { getHeroSlides, getSiteSettings } from '@/lib/content';

export default async function HomePage() {
  const [slides, site] = await Promise.all([getHeroSlides(), getSiteSettings()]);
  return (
    <>
      <HeroSlider slides={slides} />
      <ImpactStats stats={site.stats} />
    </>
  );
}
