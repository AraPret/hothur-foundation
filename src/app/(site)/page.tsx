import { HeroFirstSlide } from '@/components/hero/HeroFirstSlide';
import { getHeroSlides } from '@/lib/content';

export default async function HomePage() {
  const [first] = await getHeroSlides();
  return <main id="main">{first && <HeroFirstSlide slide={first} />}</main>;
}
