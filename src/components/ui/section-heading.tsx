import type { ReactNode } from 'react';
import { Fragment } from 'react';

import { cn } from '@/lib/utils';

export interface SectionHeadingProps {
  eyebrow?: string;
  /** One line, or several stacked lines, e.g. ['A TRADITION', 'OF GIVING']. */
  title: string | readonly string[];
  /** A word or phrase inside the title to render in saffron (case-insensitive, every match). */
  highlight?: string;
  description?: ReactNode;
  /** Optional call to action (e.g. a <Button>), placed beside the heading on wide screens. */
  action?: ReactNode;
  /** Heading element. Default h2. */
  as?: 'h1' | 'h2' | 'h3';
  /** Visual size. display = text-display-l, h1/h2 = matching type tokens. Default display. */
  size?: 'display' | 'h1' | 'h2';
  align?: 'left' | 'center';
  /** Heading id. Pass it to the parent <Section aria-labelledby>. */
  id?: string;
  /**
   * Reserved for the scroll-reveal animation added in Prompt 4. Accepted now so call sites don't
   * need to change later; it only sets data-animate on the wrapper for now.
   */
  animate?: boolean;
  className?: string;
}

const SIZE = {
  display: 'text-display-l',
  h1: 'text-h1',
  h2: 'text-h2',
} as const;

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function withHighlight(line: string, highlight?: string): ReactNode {
  if (!highlight) return line;
  const parts = line.split(new RegExp(`(${escapeRegExp(highlight)})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === highlight.toLowerCase() ? (
      <span key={i} className="text-saffron">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** Eyebrow + (stacked) title with an optional saffron highlight + description + action. */
export function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  action,
  as: Tag = 'h2',
  size = 'display',
  align = 'left',
  id,
  animate = false,
  className,
}: SectionHeadingProps) {
  const lines = typeof title === 'string' ? [title] : title;
  const centered = align === 'center';

  return (
    <div
      data-animate={animate || undefined}
      className={cn(
        'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        centered && 'items-center text-center md:flex-col md:items-center',
        className,
      )}
    >
      <div className={cn('flex max-w-3xl flex-col gap-4', centered && 'items-center')}>
        {eyebrow && <p className="text-eyebrow">{eyebrow}</p>}
        <Tag id={id} className={SIZE[size]}>
          {lines.map((line, i) => (
            <span key={i} className="block">
              {withHighlight(line, highlight)}
            </span>
          ))}
        </Tag>
        {description && <div className="max-w-2xl text-body-l text-fg-muted">{description}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
