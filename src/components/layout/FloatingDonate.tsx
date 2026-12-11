'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { usePreloader } from '@/components/preloader/PreloaderContext';
import { buttonVariants } from '@/components/ui/button-variants';
import { ROUTES } from '@/content/navigation';
import { useConsent } from '@/lib/consent';
import { cn } from '@/lib/utils';

/**
 * Donate pill for phones and tablets (master plan §5). Appears once the hero (#hero) has scrolled
 * away, or straight away on pages without one; steps aside for the footer, which has its own
 * Donate button, and for the cookie notice.
 */
export function FloatingDonate() {
  const pathname = usePathname();
  const { isDone } = usePreloader();
  const consent = useConsent();
  // Assume both are on screen until the observer reports, so the pill never flashes.
  const [heroVisible, setHeroVisible] = useState(true);
  const [footerVisible, setFooterVisible] = useState(true);

  useEffect(() => {
    const hero = document.getElementById('hero');
    const footer = document.getElementById('site-footer');
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) setHeroVisible(entry.isIntersecting);
        if (entry.target === footer) {
          setFooterVisible(entry.isIntersecting);
          if (!hero) setHeroVisible(false);
        }
      }
    });
    if (hero) observer.observe(hero);
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);

  const show = isDone && Boolean(consent) && !heroVisible && !footerVisible;

  if (!show) return null;
  return (
    <div className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 animate-in duration-300 fade-in-0 slide-in-from-bottom-6 motion-reduce:animate-none lg:hidden">
      <Link
        href={ROUTES.donate}
        data-testid="floating-donate"
        className={cn(buttonVariants({ size: 'md' }), 'rounded-pill shadow-lg')}
      >
        Donate
      </Link>
    </div>
  );
}
