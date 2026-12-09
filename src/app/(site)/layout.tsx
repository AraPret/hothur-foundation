// Critical preloader CSS first, so the overlay paints on the first frame.
import '@/components/preloader/preloader.css';

import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';
import { Preloader } from '@/components/preloader/Preloader';
import { PreloaderProvider } from '@/components/preloader/PreloaderContext';
import { PreloaderScript } from '@/components/preloader/PreloaderScript';

/**
 * Public site shell. The providers render no DOM, so the preloader's inline script and overlay are
 * the first elements in <body>. Header and footer will join here.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <PreloaderProvider>
      <SmoothScrollProvider>
        <PreloaderScript />
        <Preloader />
        {children}
      </SmoothScrollProvider>
    </PreloaderProvider>
  );
}
