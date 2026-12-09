import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';

/** Internal pages (e.g. /design-system) get the same smooth scrolling as the site. */
export default function DevLayout({ children }: { children: React.ReactNode }) {
  return <SmoothScrollProvider>{children}</SmoothScrollProvider>;
}
