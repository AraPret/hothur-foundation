// Critical preloader CSS first, so the overlay paints on the first frame.
import '@/components/preloader/preloader.css';

import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';
import { Preloader } from '@/components/preloader/Preloader';
import { PreloaderProvider, PreloaderShield } from '@/components/preloader/PreloaderContext';

/**
 * Public site shell. The providers render no DOM, so the preloader overlay is the first element in
 * <body>. Header and footer will join here, inside the shield.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <PreloaderProvider>
      <SmoothScrollProvider>
        <Preloader />
        <PreloaderShield>{children}</PreloaderShield>
      </SmoothScrollProvider>
    </PreloaderProvider>
  );
}
