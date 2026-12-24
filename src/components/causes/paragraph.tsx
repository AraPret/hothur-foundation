import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * A paragraph's text with its `emphasis` phrases (from the content) given quiet weight. The words
 * and their order are never changed: the phrase is only wrapped where it already appears.
 */
export function withEmphasis(text: string, emphasis: readonly string[] = []): ReactNode {
  const phrases = emphasis.filter((phrase) => phrase && text.includes(phrase));
  if (phrases.length === 0) return text;

  const parts: ReactNode[] = [];
  let rest = text;
  let key = 0;
  while (rest) {
    // The earliest phrase left in the text.
    let at = -1;
    let found = '';
    for (const phrase of phrases) {
      const i = rest.indexOf(phrase);
      if (i !== -1 && (at === -1 || i < at)) {
        at = i;
        found = phrase;
      }
    }
    if (at === -1) {
      parts.push(<Fragment key={key++}>{rest}</Fragment>);
      break;
    }
    if (at > 0) parts.push(<Fragment key={key++}>{rest.slice(0, at)}</Fragment>);
    parts.push(<Emphasis key={key++}>{found}</Emphasis>);
    rest = rest.slice(at + found.length);
  }
  return parts;
}

/** Quiet emphasis: full-strength text and a soft accent underline, never louder than that. */
export function Emphasis({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <strong
      data-emphasis=""
      className={cn(
        '[box-decoration-break:clone] font-semibold text-fg underline [text-decoration-color:color-mix(in_srgb,var(--accent-fg)_55%,transparent)] [text-decoration-thickness:2px] underline-offset-[0.3em]',
        className,
      )}
    >
      {children}
    </strong>
  );
}

/** A phrase of a paragraph to link where it already appears (e.g. an initiative's hashtag). */
export interface PhraseLink {
  phrase: string;
  href: string;
}

/**
 * A paragraph with `links` made into links where they appear and `emphasis` around the rest, the
 * words and their order unchanged. Each phrase is linked at its first appearance only.
 */
export function withLinks(
  text: string,
  links: readonly PhraseLink[],
  emphasis: readonly string[] = [],
  linkClassName?: string,
): ReactNode {
  const parts: ReactNode[] = [];
  let rest = text;
  let key = 0;
  for (const { phrase, href } of links) {
    const at = rest.indexOf(phrase);
    if (!phrase || at === -1) continue;
    parts.push(<Fragment key={key++}>{withEmphasis(rest.slice(0, at), emphasis)}</Fragment>);
    parts.push(
      <Link key={key++} href={href} className={linkClassName}>
        {phrase}
      </Link>,
    );
    rest = rest.slice(at + phrase.length);
  }
  if (parts.length === 0) return withEmphasis(text, emphasis);
  parts.push(<Fragment key={key++}>{withEmphasis(rest, emphasis)}</Fragment>);
  return parts;
}
