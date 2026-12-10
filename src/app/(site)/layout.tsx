// Critical preloader CSS first, so the overlay paints on the first frame.
import '@/components/preloader/preloader.css';

import { CookieNotice } from '@/components/layout/CookieNotice';
import { CustomCursor } from '@/components/layout/CustomCursor';
import { FloatingDonate } from '@/components/layout/FloatingDonate';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { SkipLink } from '@/components/layout/SkipLink';
import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';
import { Preloader } from '@/components/preloader/Preloader';
import { PreloaderProvider, PreloaderShield } from '@/components/preloader/PreloaderContext';

/**
 * Public site shell. The providers render no DOM, so the preloader overlay is the first element in
 * <body>; everything else sits in the shield, which is inert while the preloader plays. The header
 * is fixed and overlaps the page: heroes run underneath it, other pages should start with
 * `pt-header`. (Toaster lives in the root layout.)
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <PreloaderProvider>
      <SmoothScrollProvider>
        <Preloader />
        <PreloaderShield>
          <SkipLink />
          <Header />
          <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
            {children}
          </main>
          <Footer />
          <FloatingDonate />
          <CookieNotice />
          <CustomCursor />
        </PreloaderShield>
      </SmoothScrollProvider>
    </PreloaderProvider>
  );
}
