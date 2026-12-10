'use client';

import { ArrowRightIcon } from 'lucide-react';
import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavigationMenu as NavigationMenuPrimitive } from 'radix-ui';
import type { ReactNode } from 'react';

import { Icon } from '@/components/ui/icon';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { HEADER_NAV, isActive, ROUTES } from '@/content/navigation';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { duration, ease } from '@/lib/motion-tokens';
import type { HeaderData } from '@/lib/navigation';
import { cn } from '@/lib/utils';

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-chakra focus-visible:ring-0';

/** Top-level link or trigger. Full header height, so moving down into a panel never leaves it. */
const TOP_ITEM = cn(
  'relative flex h-header flex-row items-center rounded-none bg-transparent px-2.5 py-0 text-small font-medium whitespace-nowrap text-fg xl:px-4',
  'hover:bg-transparent hover:text-saffron focus:bg-transparent focus:text-fg',
  'data-[state=open]:bg-transparent data-[state=open]:text-saffron data-[state=open]:hover:bg-transparent data-[state=open]:focus:bg-transparent',
  'data-[active]:bg-transparent data-[active=true]:bg-transparent',
  FOCUS,
);

/** Tricolour underline: full under the current page, grows in on hover. */
function Underline({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'absolute inset-x-2.5 bottom-[calc(50%-1.125rem)] h-0.5 origin-left bg-grad-tricolour transition-transform duration-500 ease-out-expo group-hover/top:scale-x-100 motion-reduce:transition-none xl:inset-x-4',
        active ? 'scale-x-100' : 'scale-x-0',
      )}
    />
  );
}

/**
 * Dropdown panel. Radix mounts it when its trigger opens and keeps it through the CSS fade-out;
 * Framer Motion plays the entrance.
 */
function Panel({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <NavigationMenuPrimitive.Content
      className={cn(
        'absolute top-full left-1/2 z-50 -translate-x-1/2 pt-2 duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
        className,
      )}
    >
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 8, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        transition={{ duration: duration.base, ease: ease.easeOutExpo }}
        className="grain overflow-hidden rounded-panel border bg-elevated shadow-card"
      >
        {children}
      </motion.div>
    </NavigationMenuPrimitive.Content>
  );
}

function CausesPanel({ data }: { data: HeaderData }) {
  return (
    <Panel className="w-[min(1080px,calc(100vw-7rem))]">
      <div className="grid grid-cols-[1.7fr_1fr]">
        <div className="p-6">
          <p className="mb-4 text-eyebrow">Our causes</p>
          <ul className="grid grid-cols-6 gap-3">
            {data.causes.map((cause) => (
              // Three tiles, then two wider ones.
              <li key={cause.href} className="col-span-2 nth-[n+4]:col-span-3">
                <NavigationMenuLink
                  asChild
                  className={cn('group/tile block rounded-card p-0 hover:bg-transparent', FOCUS)}
                >
                  <Link href={cause.href} data-cursor="View">
                    <span className="relative block h-32 overflow-hidden rounded-card bg-sunken">
                      {/* The link text names the cause, so the photo is decorative here. */}
                      <Image
                        src={cause.image.src}
                        alt=""
                        fill
                        sizes="320px"
                        className="object-cover object-top transition-transform duration-700 ease-out-expo group-hover/tile:scale-105 motion-reduce:transition-none"
                      />
                      <span className="absolute bottom-2 left-2 rounded-pill bg-brand-navy px-2.5 py-0.5 text-xs font-semibold text-brand-ivory">
                        {cause.stat}
                      </span>
                    </span>
                    <span className="mt-2 block px-1 pb-1 font-semibold text-fg group-hover/tile:text-saffron">
                      {cause.title}
                    </span>
                  </Link>
                </NavigationMenuLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col border-l bg-sunken p-6">
          <p className="mb-4 text-eyebrow">Initiatives</p>
          <ul className="flex flex-col gap-1">
            {data.initiatives.map((initiative) => (
              <li key={initiative.href}>
                <NavigationMenuLink asChild className={cn('rounded-card p-3', FOCUS)}>
                  <Link href={initiative.href}>
                    <span className="font-semibold text-fg">{initiative.title}</span>
                    <span className="line-clamp-2 text-small text-fg-muted">
                      {initiative.summary}
                    </span>
                  </Link>
                </NavigationMenuLink>
              </li>
            ))}
          </ul>
          <NavigationMenuLink
            asChild
            className={cn('mt-auto flex-row items-center gap-2 rounded-card p-3', FOCUS)}
          >
            <Link href={ROUTES.causes} className="font-semibold">
              All causes <Icon icon={ArrowRightIcon} size={16} className="text-saffron" />
            </Link>
          </NavigationMenuLink>
        </div>
      </div>
    </Panel>
  );
}

function MediaPanel({ data }: { data: HeaderData }) {
  return (
    <Panel className="w-64">
      <ul className="p-3">
        {data.media.map((item) => (
          <li key={item.href}>
            <NavigationMenuLink
              asChild
              className={cn('flex-row items-center justify-between rounded-card p-3', FOCUS)}
            >
              <Link href={item.href}>
                <span className="font-semibold text-fg">{item.label}</span>
                <span className="text-small text-fg-muted tabular-nums">({item.count})</span>
              </Link>
            </NavigationMenuLink>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

interface MainNavProps {
  data: HeaderData;
  /** Open menu ('' = none), controlled so the header knows not to hide. */
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

/**
 * Desktop navigation (lg+). Radix handles the keyboard: arrows move between items and inside a
 * panel, Down enters an open panel, Esc closes it and returns focus to its trigger.
 */
export function MainNav({ data, value, onValueChange, className }: MainNavProps) {
  const pathname = usePathname();
  return (
    <NavigationMenu
      viewport={false}
      value={value}
      onValueChange={onValueChange}
      delayDuration={120}
      className={cn('static max-w-none flex-none', className)}
    >
      <NavigationMenuList className="gap-0">
        {HEADER_NAV.map((item) => {
          if (item.type === 'link') {
            const active = isActive(pathname, item.href);
            return (
              <NavigationMenuItem key={item.label}>
                <NavigationMenuLink asChild active={active} className={cn(TOP_ITEM, 'group/top')}>
                  <Link href={item.href}>
                    {item.label}
                    <Underline active={active} />
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            );
          }
          const active = item.activePrefixes.some((prefix) => isActive(pathname, prefix));
          return (
            <NavigationMenuItem
              key={item.label}
              value={item.id}
              // The wide causes panel centres on the whole nav; the small one on its trigger.
              className={item.id === 'causes' ? 'static' : undefined}
            >
              <div className="group/top relative">
                <NavigationMenuTrigger className={TOP_ITEM}>{item.label}</NavigationMenuTrigger>
                <Underline active={active || value === item.id} />
              </div>
              {item.id === 'causes' ? <CausesPanel data={data} /> : <MediaPanel data={data} />}
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
