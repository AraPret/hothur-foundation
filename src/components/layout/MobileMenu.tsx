'use client';

import { MailIcon, PhoneIcon, XIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { RefObject } from 'react';

import { Logo } from '@/components/brand/Logo';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/button-variants';
import { Icon } from '@/components/ui/icon';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet';
import { ThemeScope } from '@/components/ui/theme-scope';
import { HEADER_NAV, isActive, ROUTES, type NavLink } from '@/content/navigation';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { HeaderData } from '@/lib/navigation';
import { cn } from '@/lib/utils';

import { SocialLinks } from './SocialLinks';

const LINK =
  'block rounded-md py-4 font-display text-2xl font-semibold text-fg hover:text-saffron focus-visible:outline-2 focus-visible:outline-chakra aria-[current=page]:text-saffron';

interface MobileMenuProps {
  data: HeaderData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The button that opens the menu: it gets the focus back on close. */
  returnFocusTo: RefObject<HTMLButtonElement | null>;
}

/** Full-screen menu below lg. Radix traps focus, closes on Esc and restores focus. */
export function MobileMenu({ data, open, onOpenChange, returnFocusTo }: MobileMenuProps) {
  const pathname = usePathname();
  // Rotating a tablet to desktop width must not leave the menu open with its button gone.
  const desktop = useMediaQuery('(min-width: 1024px)');
  const close = () => onOpenChange(false);

  const groups: Record<'causes' | 'media', NavLink[]> = {
    causes: [
      ...data.causes.map((c) => ({ label: c.title, href: c.href })),
      ...data.initiatives.map((i) => ({ label: i.title, href: i.href })),
      { label: 'All causes', href: ROUTES.causes },
    ],
    media: data.media.map((m) => ({ label: `${m.label} (${m.count})`, href: m.href })),
  };

  return (
    <Sheet open={open && !desktop} onOpenChange={onOpenChange}>
      <ThemeScope theme="dark">
        <SheetContent
          side="right"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocusTo.current?.focus();
          }}
          showCloseButton={false}
          className="inset-0 h-dvh w-full gap-0 border-0 bg-brand-navy sm:max-w-none"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>

          <div className="flex h-header shrink-0 items-center justify-between px-4 md:px-8">
            <Link href="/" onClick={close} className="rounded-md">
              <Logo wordmarkClassName="max-[399px]:hidden" />
            </Link>
            <SheetClose asChild>
              <Button variant="ghost" size="icon" aria-label="Close menu" className="rounded-pill">
                <Icon icon={XIcon} size={24} />
              </Button>
            </SheetClose>
          </div>

          <nav
            aria-label="Mobile"
            data-lenis-prevent=""
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 md:px-8"
          >
            <Accordion type="single" collapsible>
              <ul className="divide-y divide-border">
                {HEADER_NAV.map((item, i) => (
                  <li
                    key={item.label}
                    className="animate-in duration-400 fade-in-0 fill-mode-backwards slide-in-from-right-6 motion-reduce:animate-none"
                    style={{ animationDelay: `${100 + i * 60}ms` }}
                  >
                    {item.type === 'link' ? (
                      <Link
                        href={item.href}
                        onClick={close}
                        aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                        className={LINK}
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <AccordionItem value={item.id} className="border-0">
                        <AccordionTrigger
                          className={cn(LINK, 'flex items-center font-display text-2xl')}
                        >
                          {item.label}
                        </AccordionTrigger>
                        <AccordionContent>
                          <ul className="flex flex-col border-l pl-4">
                            {groups[item.id].map((link) => (
                              <li key={link.href}>
                                <Link
                                  href={link.href}
                                  onClick={close}
                                  aria-current={pathname === link.href ? 'page' : undefined}
                                  className="block rounded-md py-2.5 text-body text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-chakra aria-[current=page]:text-saffron"
                                >
                                  {link.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    )}
                  </li>
                ))}
              </ul>
            </Accordion>
          </nav>

          <div className="shrink-0 border-t p-4 md:px-8">
            <div className="flex gap-3">
              <Link
                href={ROUTES.donate}
                onClick={close}
                className={cn(buttonVariants({ size: 'lg' }), 'flex-[2] rounded-pill')}
              >
                Donate
              </Link>
              <Link
                href={ROUTES.volunteer}
                onClick={close}
                className={cn(
                  buttonVariants({ variant: 'secondary', size: 'lg' }),
                  'flex-1 rounded-pill',
                )}
              >
                Volunteer
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <div className="flex flex-col text-small">
                {data.phone && (
                  <a
                    href={`tel:${data.phone.e164}`}
                    className="flex min-h-9 items-center gap-2 rounded-md text-fg"
                  >
                    <Icon icon={PhoneIcon} size={16} /> {data.phone.display}
                  </a>
                )}
                <a
                  href={`mailto:${data.email}`}
                  className="flex min-h-9 items-center gap-2 rounded-md text-fg"
                >
                  <Icon icon={MailIcon} size={16} /> {data.email}
                </a>
              </div>
              <SocialLinks socials={data.socials} />
            </div>
          </div>
        </SheetContent>
      </ThemeScope>
    </Sheet>
  );
}
