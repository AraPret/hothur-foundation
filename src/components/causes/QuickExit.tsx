'use client';

import { XIcon } from 'lucide-react';
import type { MouseEvent } from 'react';

import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

/** A neutral page to leave to. */
export const QUICK_EXIT_URL = 'https://www.google.com';

/**
 * "Leave this page", for cause pages a person experiencing abuse may be reading. Always on screen
 * and clear of the floating Donate pill and the cookie notice: on phones and tablets just under the
 * header on the right (it follows the header as it hides), since both of those sit at the bottom;
 * on desktops, where there is no floating Donate pill, bottom right (the cookie notice is bottom
 * left), away from the hero's face.
 *
 * It is a plain link to a neutral site, so it works without JavaScript. With JavaScript, a click
 * (or Enter) replaces this page in the tab's history with `location.replace()`, so Back does not
 * return here. It does not clear the browser's history, and the page never says it does. It acts
 * only on a deliberate click or key press: no shortcut, nothing on hover or scroll.
 */
export function QuickExit({ className }: { className?: string }) {
  const leave = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    window.location.replace(QUICK_EXIT_URL);
  };

  return (
    <a
      href={QUICK_EXIT_URL}
      rel="noreferrer"
      referrerPolicy="no-referrer"
      data-quick-exit=""
      data-theme="dark"
      onClick={leave}
      className={cn(
        'fixed top-[calc(var(--header-visible-h,var(--header-h))+0.75rem)] right-3 z-40 sm:right-5 lg:top-auto lg:right-6 lg:bottom-6',
        'inline-flex min-h-11 items-center gap-2 rounded-pill border border-fg/25 bg-elevated/95 px-4 text-small font-medium text-fg shadow-lg backdrop-blur',
        'transition-[top,background-color,border-color] duration-400 ease-out-expo hover:border-fg/60 hover:bg-elevated motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chakra',
        className,
      )}
    >
      <Icon icon={XIcon} size={16} />
      Leave this page
    </a>
  );
}
