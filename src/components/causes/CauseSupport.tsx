import { MailIcon, PhoneIcon } from 'lucide-react';
import Link from 'next/link';

import { Reveal } from '@/components/motion/Reveal';
import { Icon } from '@/components/ui/icon';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { buttonVariants } from '@/components/ui/button-variants';
import { CTA_TRIAD } from '@/content/navigation';
import { isTodo, type SiteSettings } from '@/content/types';
import { cn } from '@/lib/utils';

import { PetalRing } from './PetalGlow';

/** Only what is confirmed: no TODO markers, nothing waiting for verification. */
export function supportContacts(site: SiteSettings) {
  const confirmed = <T extends { placeholder?: boolean; needsVerification?: boolean }>(item: T) =>
    !item.placeholder && !item.needsVerification;
  return {
    helplines: site.helplines.filter((h) => confirmed(h) && !isTodo(h.number) && h.number),
    phones: site.phones.filter((p) => confirmed(p) && !isTodo(p.display) && !isTodo(p.e164)),
    email: site.email && !isTodo(site.email) ? site.email : undefined,
  };
}

const contactLink =
  'inline-flex min-h-11 items-center gap-3 rounded-md text-body-l text-fg underline decoration-fg/25 underline-offset-4 transition-colors hover:decoration-[var(--a1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chakra';

/**
 * The calm close of every cause page: the ways to help (the site's donate and volunteer routes)
 * and the ways to reach the Foundation. A helpline appears only once its number is confirmed.
 * `contactsFirst` puts the phone and email before the buttons, in reading and tab order (pages a
 * person who needs help may be reading).
 */
export function CauseSupport({
  site,
  contactsFirst = false,
}: {
  site: SiteSettings;
  contactsFirst?: boolean;
}) {
  const { helplines, phones, email } = supportContacts(site);
  const hasContacts = helplines.length + phones.length > 0 || email;

  const heading = (
    <SectionHeading
      id="support-heading"
      eyebrow="Get involved"
      title="Stand with us"
      size="h1"
      animate
    />
  );

  const actions = (
    <Reveal className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Link
        href={CTA_TRIAD.donate.href}
        data-cursor="Donate"
        className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'rounded-pill')}
      >
        {CTA_TRIAD.donate.label}
      </Link>
      <Link
        href={CTA_TRIAD.volunteer.href}
        className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }), 'rounded-pill')}
      >
        {CTA_TRIAD.volunteer.label}
      </Link>
    </Reveal>
  );

  const contacts = hasContacts && (
    <Reveal className={contactsFirst ? undefined : 'lg:col-span-5'}>
      <h3 className="text-eyebrow">Talk to us</h3>
      <ul className="mt-4 flex flex-col gap-1">
        {helplines.map((helpline) => (
          <li key={helpline.number}>
            <a href={`tel:${helpline.number.replace(/[^\d+]/g, '')}`} className={contactLink}>
              <Icon icon={PhoneIcon} size={20} className="text-accent-fg" />
              <span className="flex flex-col">
                <span className="text-small text-fg-muted">{helpline.label}</span>
                {helpline.number}
              </span>
            </a>
            {helpline.hours && <p className="text-small text-fg-muted">{helpline.hours}</p>}
          </li>
        ))}
        {phones.map((phone) => (
          <li key={phone.e164}>
            <a href={`tel:${phone.e164}`} className={contactLink}>
              <Icon icon={PhoneIcon} size={20} className="text-accent-fg" />
              <span>
                <span className="sr-only">{phone.label}: </span>
                {phone.display}
              </span>
            </a>
          </li>
        ))}
        {email && (
          <li>
            <a href={`mailto:${email}`} className={cn(contactLink, 'break-all')}>
              <Icon icon={MailIcon} size={20} className="shrink-0 text-accent-fg" />
              <span>
                <span className="sr-only">Email: </span>
                {email}
              </span>
            </a>
          </li>
        )}
      </ul>
    </Reveal>
  );

  return (
    <Section
      id="support"
      theme="light"
      aria-labelledby="support-heading"
      className="isolate overflow-clip"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-48 -z-10 w-[min(90vw,640px)] -translate-y-1/2 opacity-50 md:-right-24"
      >
        <PetalRing className="h-auto w-full" />
      </div>

      {contactsFirst ? (
        <div className="flex max-w-3xl flex-col gap-10">
          {heading}
          {contacts}
          {actions}
        </div>
      ) : (
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-8 lg:col-span-7">
            {heading}
            {actions}
          </div>
          {contacts}
        </div>
      )}
    </Section>
  );
}
