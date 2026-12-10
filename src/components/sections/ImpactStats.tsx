import { ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';

import { Counter } from '@/components/motion/Counter';
import { Reveal } from '@/components/motion/Reveal';
import { Icon } from '@/components/ui/icon';
import { ROUTES } from '@/content/navigation';
import type { Stat } from '@/content/types';
import { cn } from '@/lib/utils';

/** Impact counters (master plan §6.1): a panel that rides up over the bottom of the hero. */
export function ImpactStats({ stats }: { stats: Stat[] }) {
  return (
    <section
      id="impact"
      data-theme="dark"
      aria-labelledby="impact-heading"
      className="grain relative z-10 -mt-16 overflow-hidden rounded-t-panel bg-elevated text-fg"
    >
      <div className="container-site py-14 lg:py-20">
        <h2 id="impact-heading" className="sr-only">
          Our impact
        </h2>
        <Reveal
          stagger={0.1}
          className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[1.1fr_1.4fr_1.5fr_0.8fr] lg:gap-x-0"
        >
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className={cn(
                'relative flex flex-col gap-3 lg:px-8 lg:first:pl-0',
                // Tricolour hairlines: between columns on desktop, between the two rows on mobile.
                i >= 2 &&
                  'max-lg:before:absolute max-lg:before:inset-x-0 max-lg:before:-top-6 max-lg:before:h-px max-lg:before:bg-grad-tricolour',
                i > 0 &&
                  'lg:before:absolute lg:before:inset-y-1 lg:before:left-0 lg:before:w-px lg:before:bg-[linear-gradient(180deg,var(--brand-saffron),var(--brand-ivory),var(--brand-green))]',
              )}
            >
              <Counter
                value={stat.value}
                prefix={stat.prefix}
                suffix={stat.suffix}
                decimals={stat.decimals}
                format={stat.format}
                className="text-display-l whitespace-nowrap text-green max-sm:text-[2rem]"
                prefixClassName="mr-[0.15em] text-[0.4em] tracking-normal normal-case"
                plusClassName="text-saffron"
              />
              <p className="text-small tracking-[0.08em] text-fg-muted uppercase">{stat.label}</p>
            </div>
          ))}
        </Reveal>
        <p className="mt-12">
          <Link
            href={ROUTES.about}
            className="inline-flex items-center gap-2 rounded-sm font-semibold underline-offset-4 hover:text-saffron hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chakra"
          >
            See how we work <Icon icon={ArrowRightIcon} size={16} />
          </Link>
        </p>
      </div>
    </section>
  );
}
