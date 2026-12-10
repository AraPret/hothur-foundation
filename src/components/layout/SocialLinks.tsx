import type { ReactNode } from 'react';

import type { SocialLink } from '@/content/types';
import { cn } from '@/lib/utils';

/* lucide no longer ships brand marks, so these are drawn inline (24 × 24). */
const ICONS: Record<SocialLink['platform'], ReactNode> = {
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.75">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
    </g>
  ),
  x: (
    <path
      fill="currentColor"
      d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
    />
  ),
  facebook: (
    <path
      fill="currentColor"
      d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z"
    />
  ),
  youtube: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M6 4.5h12a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4Zm4 4.2v6.6l5.6-3.3z"
    />
  ),
};

export function SocialLinks({ socials, className }: { socials: SocialLink[]; className?: string }) {
  return (
    <ul className={cn('flex items-center gap-2', className)}>
      {socials.map((social) => (
        <li key={social.platform}>
          <a
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${social.label} (opens in a new tab)`}
            className="flex size-11 items-center justify-center rounded-pill border text-fg transition-colors hover:border-saffron hover:text-saffron focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chakra"
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              {ICONS[social.platform]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
