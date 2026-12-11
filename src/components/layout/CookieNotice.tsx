'use client';

import Link from 'next/link';

import { usePreloader } from '@/components/preloader/PreloaderContext';
import { Button } from '@/components/ui/button';
import { setConsent, useConsent } from '@/lib/consent';

/**
 * Cookie choice (master plan §5). Not a modal: the page stays usable, and until a choice is made
 * only essential cookies are allowed (see src/lib/consent.ts).
 */
export function CookieNotice() {
  const consent = useConsent();
  const { isDone } = usePreloader();

  // Only once we know there is no choice yet, and the preloader has finished.
  if (consent !== null || !isDone) return null;

  return (
    <section
      aria-label="Cookie notice"
      data-theme="dark"
      className="fixed inset-x-4 bottom-4 z-40 animate-in rounded-card border bg-elevated p-5 text-fg shadow-lg duration-500 fade-in-0 slide-in-from-bottom-6 motion-reduce:animate-none sm:right-auto sm:max-w-md"
    >
      <p className="text-small">
        We use essential cookies to run this site. Others only load if you accept them.{' '}
        <Link href="/cookies" className="underline underline-offset-4 hover:text-saffron">
          Cookie policy
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setConsent('essential')}>
          Essential only
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setConsent('all')}>
          Accept all
        </Button>
      </div>
    </section>
  );
}
