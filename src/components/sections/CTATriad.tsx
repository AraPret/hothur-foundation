import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button-variants';
import { CTA_TRIAD } from '@/content/navigation';
import { cn } from '@/lib/utils';

/** Donate · Volunteer · Partner with us: the intro, the footer and (later) the Donate section. */
export function CTATriad({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:flex-wrap', className)}>
      <Link
        href={CTA_TRIAD.donate.href}
        data-cursor="Donate"
        className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'rounded-pill')}
      >
        {CTA_TRIAD.donate.label}
      </Link>
      <Link
        href={CTA_TRIAD.volunteer.href}
        className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }), 'rounded-pill')}
      >
        {CTA_TRIAD.volunteer.label}
      </Link>
      <Link
        href={CTA_TRIAD.partner.href}
        className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }), 'rounded-pill')}
      >
        {CTA_TRIAD.partner.label}
      </Link>
    </div>
  );
}
