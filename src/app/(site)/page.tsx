import type { Metadata } from 'next';

import { HeroSlider } from '@/components/hero/HeroSlider';
import { AraLumiereFeature } from '@/components/sections/AraLumiereFeature';
import { AssociatesSection } from '@/components/sections/AssociatesSection';
import { CausesScroller } from '@/components/sections/CausesScroller';
import { DonateCTA } from '@/components/sections/DonateCTA';
import { ImpactStats } from '@/components/sections/ImpactStats';
import { InitiativesSection } from '@/components/sections/InitiativesSection';
import { IntroSection } from '@/components/sections/IntroSection';
import { LatestProgrammes } from '@/components/sections/LatestProgrammes';
import { LeadershipSection } from '@/components/sections/LeadershipSection';
import { ReachMap } from '@/components/sections/ReachMap';
import { ReachSection } from '@/components/sections/ReachSection';
import { RecognitionSection } from '@/components/sections/RecognitionSection';
import { Seam } from '@/components/sections/Seam';
import { VoicesSection } from '@/components/sections/VoicesSection';
import { reachPins } from '@/content/reach';
import { withBlur } from '@/lib/blur';
import {
  getAraLumiere,
  getAwards,
  getCauses,
  getHeroSlides,
  getInitiatives,
  getLatestProgrammes,
  getLeaders,
  getPartners,
  getPress,
  getSiteSettings,
  getTestimonials,
} from '@/lib/content';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from '@/lib/seo';
import { homeStructuredData } from '@/lib/structured-data';

export function generateMetadata(): Metadata {
  const images = [{ url: '/opengraph-image', width: 1200, height: 630, alt: SITE_NAME }];
  const title = `${SITE_NAME} — ${SITE_TAGLINE}`;
  return {
    title: { absolute: title },
    description: SITE_DESCRIPTION,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: SITE_NAME,
      url: '/',
      title,
      description: SITE_DESCRIPTION,
      images,
    },
    twitter: { card: 'summary_large_image', title, description: SITE_DESCRIPTION, images },
  };
}

export default async function HomePage() {
  const [
    slides,
    site,
    causes,
    initiatives,
    programmes,
    leaders,
    ara,
    awards,
    press,
    voices,
    partners,
  ] = await Promise.all([
    getHeroSlides(),
    getSiteSettings(),
    getCauses(),
    getInitiatives(),
    getLatestProgrammes(8),
    getLeaders(),
    getAraLumiere(),
    getAwards(),
    getPress(),
    getTestimonials(),
    getPartners(),
  ]);
  const figure = (label: string) => site.stats.find((s) => s.label === label)?.display ?? '';
  const pins = reachPins(site.offices);

  return (
    <>
      <script
        type="application/ld+json"
        // Escaped so that no content can close the script element.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homeStructuredData(site, leaders)).replace(/</g, '\\u003c'),
        }}
      />
      {/* One h1 that never changes: the slides' headlines are h2s. */}
      <h1 className="sr-only">
        {SITE_NAME}: {SITE_TAGLINE}
      </h1>
      <HeroSlider slides={slides} />
      <ImpactStats stats={site.stats} />
      <Seam from="elevated" to="light" />
      <IntroSection />
      <Seam from="light" to="dark" />
      <CausesScroller causes={withBlur(causes)} />
      <InitiativesSection initiatives={withBlur(initiatives)} />
      <ReachSection
        offices={site.offices}
        pins={pins}
        map={<ReachMap pins={pins} />}
        programmes={figure('Programmes')}
        beneficiaries={figure('Beneficiaries')}
      />
      <Seam from="dark" to="light" />
      <LatestProgrammes programmes={withBlur(programmes)} founded={site.founded} />
      <Seam from="light" to="dark" />
      <LeadershipSection leaders={withBlur(leaders)} />
      <AraLumiereFeature araLumiere={withBlur(ara)} />
      <RecognitionSection awards={awards} press={press} />
      <Seam from="sunken" to="light" />
      <VoicesSection testimonials={voices} />
      <AssociatesSection partners={partners} />
      <Seam from="light" to="dark" />
      <DonateCTA registrations={site.registrations} />
    </>
  );
}
