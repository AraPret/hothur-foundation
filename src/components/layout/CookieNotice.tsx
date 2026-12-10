'use client';

import { motion } from 'motion/react';
import Link from 'next/link';

import { usePreloader } from '@/components/preloader/PreloaderContext';
import { Button } from '@/components/ui/button';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { setConsent, useConsent } from '@/lib/consent';
import { spring } from '@/lib/motion-tokens';

/**
 * Cookie choice (master plan §5). Not a modal: the page stays usable, and until a choice is made
 * only essential cookies are allowed (see src/lib/consent.ts).
 */
export function CookieNotice() {
  const consent = useConsent();
  const reduced = useReducedMotion();
  const { isDone } = usePreloader();

  // Only once we know there is no choice yet, and the preloader has finished.
  if (consent !== null || !isDone) return null;

  return (
    <motion.section
      aria-label="Cookie notice"
      data-theme="dark"
      initial={reduced ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring}
      className="fixed inset-x-4 bottom-4 z-40 rounded-card border bg-elevated p-5 text-fg shadow-lg sm:right-auto sm:max-w-md"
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
    </motion.section>
  );
}
