import { cacheLife } from 'next/cache';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { ChakraFlower } from '@/components/brand/ChakraFlower';
import { Logo } from '@/components/brand/Logo';
import { TricolourLine } from '@/components/brand/TricolourLine';
import { SplitHeading } from '@/components/motion/SplitHeading';
import { CTATriad } from '@/components/sections/CTATriad';
import { FOOTER_COLUMNS, LEGAL_LINKS, ROUTES } from '@/content/navigation';
import type { Office, Registration } from '@/content/types';
import { getSiteSettings } from '@/lib/content';

import { BackToTop } from './BackToTop';
import { SocialLinks } from './SocialLinks';

const LINK =
  'rounded-sm text-fg-muted underline-offset-4 transition-colors hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chakra';

/** Registrations shown in the strip, in order. PAN joins once it is verified. */
const STRIP: Registration['id'][] = ['12a', '80g', 'fcra', 'darpan', 'pan'];

/** Reading the clock has to be cached, or it would make every page dynamic. */
async function CurrentYear() {
  'use cache';
  cacheLife('days');
  return <>{new Date().getFullYear()}</>;
}

function ColumnTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="mb-4 font-sans text-small font-semibold text-fg">
      {children}
    </h3>
  );
}

function OfficeBlock({ office, children }: { office: Office; children?: ReactNode }) {
  return (
    <div>
      <ColumnTitle>
        {office.city}
        {office.kind === 'registered' && (
          <span className="ml-2 font-normal text-fg-muted">Registered office</span>
        )}
      </ColumnTitle>
      <address className="text-small text-fg-muted not-italic">
        {office.addressLines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
        <span className="block">
          {office.city} {office.postalCode}
          {office.district ? `, ${office.district}` : ''}
        </span>
        <span className="block">
          {office.region}, {office.country}
        </span>
        {children}
      </address>
    </div>
  );
}

/** Site footer (master plan §5). Always dark, whatever the page above it. */
export async function Footer() {
  const site = await getSiteSettings();

  const registrations = STRIP.flatMap((id) => site.registrations.filter((r) => r.id === id)).filter(
    (r) => !(r.id === 'pan' && r.needsVerification),
  );

  return (
    <footer
      id="site-footer"
      data-theme="dark"
      className="relative isolate overflow-hidden bg-sunken text-fg cv-auto"
    >
      <TricolourLine />

      {/* Huge, slow chakra flower behind everything. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-[20%] -z-10 aspect-square w-[min(110vw,1100px)] -translate-y-1/2 opacity-[0.06] lg:-right-[10%]"
      >
        <ChakraFlower
          variant="outline"
          size="100%"
          decorative
          className="animate-[spin_60s_linear_infinite] motion-reduce:animate-none"
        />
      </div>

      <section aria-labelledby="footer-cta" className="border-b">
        <div className="container-site flex flex-col gap-10 py-16 lg:flex-row lg:items-end lg:justify-between lg:py-24">
          <SplitHeading
            id="footer-cta"
            text={['EVERY HAND', 'LIFTS A LIFE']}
            highlight="LIFTS"
            split="chars"
            className="text-display-l"
          />
          <CTATriad className="lg:shrink-0" />
        </div>
      </section>

      <div className="container-site">
        <div className="grid gap-12 py-14 lg:grid-cols-[1fr_2.4fr]">
          <div className="flex flex-col items-start gap-6">
            <Link
              href="/"
              className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chakra"
            >
              <Logo size={48} />
            </Link>
            <SocialLinks socials={site.socials} />
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <ColumnTitle>{column.title}</ColumnTitle>
                <ul className="flex flex-col gap-2.5 text-small">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className={LINK}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <section aria-labelledby="footer-offices" className="border-t py-12">
          <h2 id="footer-offices" className="sr-only">
            Our offices
          </h2>
          <div className="grid gap-10 md:grid-cols-3">
            {site.offices.map((office) => (
              <OfficeBlock key={office.id} office={office}>
                {/* The site's phone numbers and email belong to the registered office. */}
                {office.kind === 'registered' && (
                  <span className="mt-4 flex flex-col items-start gap-1.5">
                    {site.phones.map((phone) => (
                      <a key={phone.e164} href={`tel:${phone.e164}`} className={LINK}>
                        {phone.display}
                      </a>
                    ))}
                    <a href={`mailto:${site.email}`} className={LINK}>
                      {site.email}
                    </a>
                  </span>
                )}
              </OfficeBlock>
            ))}
          </div>
        </section>

        <section aria-labelledby="footer-registrations" className="border-t py-8">
          <h2 id="footer-registrations" className="sr-only">
            Registrations
          </h2>
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr]">
            {registrations.map((r) => (
              <div key={r.id} className="min-w-0">
                <dt className="text-xs text-fg-muted">{r.label}</dt>
                <dd className="mt-1 text-small [overflow-wrap:anywhere]">{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-small">
            <Link href={ROUTES.approvals} className={LINK}>
              All registrations and approvals
            </Link>
          </p>
        </section>

        <div className="flex flex-col gap-5 border-t py-6 pb-24 text-small text-fg-muted md:flex-row md:items-center md:justify-between lg:pb-6">
          <p>
            © <CurrentYear /> {site.legalName}. All rights reserved.
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={LINK}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
