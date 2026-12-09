import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';

/**
 * Public site shell. Lenis smooth scrolling wraps every page; header, footer and preloader will
 * join it here.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SmoothScrollProvider>{children}</SmoothScrollProvider>;
}
