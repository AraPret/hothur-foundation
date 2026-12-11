'use client';

import { MenuIcon, SearchIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { Logo } from '@/components/brand/Logo';
import { TricolourLine } from '@/components/brand/TricolourLine';
import { Magnetic } from '@/components/motion/Magnetic';
import { useLenis } from '@/components/motion/SmoothScrollProvider';
import { usePreloaderDone } from '@/components/preloader/PreloaderContext';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/button-variants';
import { Icon } from '@/components/ui/icon';
import { ROUTES } from '@/content/navigation';
import type { HeaderData } from '@/lib/navigation';
import { cn } from '@/lib/utils';

import { MainNav } from './MainNav';

// These load only when first opened.
const SearchDialog = dynamic(() => import('./SearchDialog').then((m) => m.SearchDialog), {
  ssr: false,
});

const MobileMenu = dynamic(() => import('./MobileMenu').then((m) => m.MobileMenu), { ssr: false });

/** Scroll distance (px) after which the header turns solid. */
const SOLID_AT = 80;
/** Never hide above this, so the header doesn't flicker around the top of the page. */
const HIDE_AFTER = 200;
/** Ignore smaller movements (touch jitter). */
const MIN_DELTA = 4;

export function HeaderClient({ data }: { data: HeaderData }) {
  const { lenis, stop, start } = useLenis();

  const [scrolled, setScrolled] = useState(false);
  const [scrolledAway, setScrolledAway] = useState(false);
  const [menu, setMenu] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileLoaded, setMobileLoaded] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoaded, setSearchLoaded] = useState(false);
  const [keyboardInside, setKeyboardInside] = useState(false);

  /* Solid after 80px; hides on the way down, returns on the way up. */
  useEffect(() => {
    let last = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > SOLID_AT);
      if (y <= HIDE_AFTER) setScrolledAway(false);
      else if (Math.abs(y - last) >= MIN_DELTA) {
        // Lenis knows the intended direction; natively, compare positions.
        const direction = lenis?.isScrolling ? lenis.direction : Math.sign(y - last);
        setScrolledAway(direction > 0);
      } else return; // keep `last`, so slow scrolling still adds up
      last = y;
    };
    const first = requestAnimationFrame(update); // reload or back/forward mid-page
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener('scroll', update);
    };
  }, [lenis]);

  const toggleSearch = (open: boolean) => {
    if (open) {
      setSearchLoaded(true);
      setMobileOpen(false);
      setMenu('');
    }
    setSearchOpen(open);
  };

  /* /?q=word opens the search (the address given to search engines). */
  const [query, setQuery] = useState('');
  usePreloaderDone(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (!q) return;
    setQuery(q);
    setSearchLoaded(true);
    setSearchOpen(true);
  });

  /* ⌘K / Ctrl+K. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      // The preloader makes the page inert: don't open anything underneath it.
      if (document.querySelector('[data-preloader-shield][inert]')) return;
      setSearchLoaded(true);
      setMobileOpen(false);
      setMenu('');
      setSearchOpen((open) => !open);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* Freeze smooth scrolling behind the full-screen layers. */
  const modal = mobileOpen || searchOpen;
  useEffect(() => {
    if (!modal) return;
    stop();
    return () => start();
  }, [modal, stop, start]);

  const menuOpen = menu !== '' || modal;
  const hidden = scrolledAway && !menuOpen && !keyboardInside;
  const solid = scrolled || menu !== '';

  return (
    <>
      <header
        data-theme="dark"
        data-state={solid ? 'solid' : 'transparent'}
        data-hidden={hidden || undefined}
        className={cn(
          'fixed inset-x-0 top-0 z-50 bg-transparent transition-transform duration-400 ease-out-expo motion-reduce:transition-none',
          hidden && '-translate-y-[101%]',
        )}
        style={{ viewTransitionName: 'site-header' }}
        // Keyboard focus only: a mouse click on a link must not pin the header open.
        onFocus={(event) => setKeyboardInside(event.target.matches(':focus-visible'))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardInside(false);
        }}
      >
        {/* Background layers: a scrim for legibility over the hero, then the solid bar. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[140%] bg-gradient-to-b from-brand-navy/80 to-transparent"
        />
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 -z-10 bg-elevated/80 backdrop-blur-xl transition-opacity duration-400',
            solid ? 'opacity-100' : 'opacity-0',
          )}
        />
        <TricolourLine
          className={cn(
            'absolute inset-x-0 bottom-0 transition-transform duration-700 ease-out-expo motion-reduce:transition-none',
            solid ? 'scale-x-100' : 'scale-x-0',
          )}
        />

        <div className="mx-auto grid h-header max-w-[1440px] grid-cols-[1fr_auto] items-center gap-4 px-4 text-fg md:px-8 lg:grid-cols-[1fr_auto_1fr]">
          <Link
            href="/"
            className="justify-self-start rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chakra"
          >
            <Logo wordmarkClassName="max-[399px]:hidden" />
          </Link>

          <MainNav data={data} value={menu} onValueChange={setMenu} className="max-lg:hidden" />

          <div className="flex items-center gap-1 justify-self-end sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Search"
              aria-keyshortcuts="Meta+K Control+K"
              aria-haspopup="dialog"
              className="rounded-pill"
              onClick={() => toggleSearch(true)}
            >
              <Icon icon={SearchIcon} />
            </Button>
            <Link
              href={ROUTES.volunteer}
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'sm' }),
                'rounded-pill max-lg:hidden',
              )}
            >
              Volunteer
            </Link>
            <Magnetic radius={40}>
              <Link
                href={ROUTES.donate}
                data-cursor="Donate"
                className={cn(buttonVariants({ variant: 'primary', size: 'sm' }), 'rounded-pill')}
              >
                Donate
              </Link>
            </Magnetic>
            <Button
              ref={menuButton}
              variant="ghost"
              size="icon"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={mobileOpen}
              className="rounded-pill lg:hidden"
              onClick={() => {
                setMobileLoaded(true);
                setMobileOpen(true);
              }}
            >
              <Icon icon={MenuIcon} size={24} />
            </Button>
          </div>
        </div>
      </header>

      {mobileLoaded && (
        <MobileMenu
          data={data}
          open={mobileOpen}
          onOpenChange={setMobileOpen}
          returnFocusTo={menuButton}
        />
      )}
      {searchLoaded && (
        <SearchDialog
          entries={data.search}
          initialQuery={query}
          open={searchOpen}
          onOpenChange={toggleSearch}
        />
      )}
    </>
  );
}
