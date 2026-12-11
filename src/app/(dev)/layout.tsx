import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

/**
 * Tooltips and toasts are only used here so far. When a site page needs them, add them to that
 * page rather than the root layout: together they cost ~20 KB of JavaScript.
 */
/** Internal pages (e.g. /design-system) get the same smooth scrolling as the site. */
export default function DevLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScrollProvider>
      <TooltipProvider>{children}</TooltipProvider>
      <Toaster />
    </SmoothScrollProvider>
  );
}
