import type { Metadata, Viewport } from 'next';

import { TricolourWipe } from '@/components/transitions/TricolourWipe';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { fontVariables } from '@/lib/fonts';
import { defaultMetadata } from '@/lib/seo';
import { cn } from '@/lib/utils';

import '@/styles/globals.css';

export const metadata: Metadata = defaultMetadata;

export const viewport: Viewport = {
  // The site is dark-first, so the browser chrome is always Ink-Navy.
  themeColor: '#070B1F',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // The preloader locks scrolling (style) and adds `js-preloader` to <html> before hydration.
    <html lang="en-IN" className={cn('dark h-full', fontVariables)} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <TooltipProvider>{children}</TooltipProvider>
        <TricolourWipe />
        <Toaster />
      </body>
    </html>
  );
}
