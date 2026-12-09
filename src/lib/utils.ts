import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge needs to know the design system's custom utilities. Otherwise it treats e.g.
 * `text-h1` as a text colour and drops it when it meets `text-fg`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display-xl',
        'display-l',
        'h1',
        'h2',
        'h3',
        'h4',
        'body-l',
        'body',
        'small',
        'eyebrow',
      ],
      radius: ['input', 'card', 'panel', 'pill'],
      shadow: ['card'],
      ease: ['out-expo', 'in-out-quart'],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
