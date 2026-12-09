import { Fragment, type ReactNode } from 'react';

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Wrap every (case-insensitive) occurrence of `highlight` in a saffron span. */
export function withHighlight(line: string, highlight?: string): ReactNode {
  if (!highlight) return line;
  const parts = line.split(new RegExp(`(${escapeRegExp(highlight)})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === highlight.toLowerCase() ? (
      <span key={i} className="text-saffron" data-highlight="">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/**
 * Heading content as stacked block lines, with an optional highlight. Shared by SectionHeading
 * and SplitHeading so both render identical markup; SplitText then keeps the highlight spans.
 */
export function HeadingLines({
  text,
  highlight,
}: {
  text: string | readonly string[];
  highlight?: string;
}) {
  const lines = typeof text === 'string' ? [text] : text;
  return lines.map((line, i) => (
    <span key={i} className="block">
      {withHighlight(line, highlight)}
    </span>
  ));
}
