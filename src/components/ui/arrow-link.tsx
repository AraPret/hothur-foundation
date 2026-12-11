import { ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { Icon } from './icon';

interface ArrowLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

/** "View all →" text link with a 44px tall target. */
export function ArrowLink({ href, children, className }: ArrowLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-sm font-semibold underline-offset-4 hover:text-saffron hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chakra',
        className,
      )}
    >
      {children} <Icon icon={ArrowRightIcon} size={16} />
    </Link>
  );
}
