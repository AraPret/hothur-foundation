import { Counter } from '@/components/motion/Counter';
import { Reveal } from '@/components/motion/Reveal';
import { Section, type SectionTheme } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Stat } from '@/content/types';
import { cn } from '@/lib/utils';

export interface CauseStatsProps {
  stats: Stat[];
  id?: string;
  eyebrow?: string;
  title: string;
  theme?: SectionTheme;
}

/** Grid for 3, 4 or 5 figures (any other count falls back to the 3-column grid). */
const GRID: Record<number, string> = {
  3: 'md:grid-cols-3',
  4: 'sm:grid-cols-2 xl:grid-cols-4',
  // Two wide, then three: a six-column grid on desktop; on tablets the fifth spans the row.
  5: 'sm:grid-cols-2 lg:grid-cols-6 lg:[&>li:nth-child(-n+2)]:col-span-3 lg:[&>li:nth-child(n+3)]:col-span-2 sm:max-lg:[&>li:last-child]:col-span-2',
};

/**
 * Every statistic of a cause: the animated figure (Counter, final value in the server HTML), its
 * short label and its full description, always visible (never only on hover).
 */
export function CauseStats({
  stats,
  id = 'stats',
  eyebrow,
  title,
  theme = 'dark',
}: CauseStatsProps) {
  if (stats.length === 0) return null;
  const headingId = `${id}-heading`;

  return (
    <Section id={id} theme={theme} aria-labelledby={headingId}>
      <SectionHeading id={headingId} eyebrow={eyebrow} title={title} size="h1" animate />
      <Reveal
        as="ul"
        stagger
        y={24}
        className={cn(
          'mt-12 grid gap-4 md:mt-16 lg:gap-6',
          GRID[stats.length] ?? 'sm:grid-cols-2 lg:grid-cols-3',
        )}
      >
        {stats.map((stat) => (
          <li
            key={`${stat.display}-${stat.label}`}
            className="relative flex flex-col gap-4 overflow-clip rounded-card border bg-elevated p-6 shadow-card glow-inner md:p-8"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(to_right,var(--a1),var(--a2))] opacity-80"
            />
            <StatItem stat={stat} />
          </li>
        ))}
      </Reveal>
    </Section>
  );
}

/**
 * One statistic: the animated figure, its label (h3) and its full description, plus its source.
 * `data-stat` marks it wherever a story places it (tests check every statistic by it).
 */
export function StatItem({
  stat,
  className,
  figureClassName,
  animate = true,
}: {
  stat: Stat;
  className?: string;
  figureClassName?: string;
  /** false = the figure is shown as it is, without counting up (ordinals such as "3rd"). */
  animate?: boolean;
}) {
  return (
    <div data-stat="" className={cn('flex flex-1 flex-col gap-4', className)}>
      <Counter
        value={stat.value}
        prefix={stat.prefix}
        suffix={stat.suffix}
        decimals={stat.decimals}
        format={stat.format}
        animate={animate}
        className={cn(
          'font-display text-[clamp(2.5rem,4.2vw,4rem)] leading-none font-semibold tracking-[-0.02em] text-accent-fg',
          figureClassName,
        )}
      />
      <h3 className="text-h4 text-balance text-fg">{stat.label}</h3>
      {stat.description && <p className="text-body text-fg-muted">{stat.description}</p>}
      {stat.source && <p className="mt-auto text-small text-fg-muted">Source: {stat.source}</p>}
    </div>
  );
}
