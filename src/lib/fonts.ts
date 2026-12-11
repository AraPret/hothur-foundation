import { Fraunces, Inter } from 'next/font/google';
import localFont from 'next/font/local';

/**
 * Brand typography (master plan §3.3).
 *
 * next/font self-hosts every file and generates a metric-matched fallback, so swapping in the web
 * font causes no layout shift. The CSS variables set here are consumed by the Tailwind theme in
 * src/styles/globals.css, which exposes them as --font-display / --font-sans / --font-serif
 * (font-display, font-sans, font-serif utilities). They use distinct names so the theme variables
 * never reference themselves.
 */

/** Display — Clash Display 600/700 (Fontshare, ITF Free Font Licence; see src/fonts/README.md). */
export const clashDisplay = localFont({
  src: [
    { path: '../fonts/ClashDisplay-Semibold.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/ClashDisplay-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-clash',
  display: 'swap',
  adjustFontFallback: 'Arial',
});

/** Body / UI — Inter, variable weight axis. */
export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

/** Accent quotes — Fraunces italic 400/600. */
export const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '600'],
  style: ['italic'],
  variable: '--font-fraunces',
  display: 'swap',
  preload: false, // one quote, far down the page
});

/** Apply on <html> so every font variable is available site-wide. */
export const fontVariables = [clashDisplay.variable, inter.variable, fraunces.variable].join(' ');
