import Link from 'next/link';

import { ChakraFlower } from '@/components/brand/ChakraFlower';
import { CuppedHands } from '@/components/brand/CuppedHands';
import { SplitHeading } from '@/components/motion/SplitHeading';
import { Section } from '@/components/ui/section';
import { ROUTES } from '@/content/navigation';
import type { Registration } from '@/content/types';

import { DonateForm } from './DonateForm';

/** Donate (master plan §6.1, item 14). */
export function DonateCTA({ registrations }: { registrations: Registration[] }) {
  const fcra = registrations.find((r) => r.id === 'fcra')?.value;
  return (
    <Section
      deferred
      id="donate"
      theme="dark"
      aria-labelledby="donate-heading"
      className="overflow-hidden"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grad-dawn" />
      <div className="relative flex flex-col items-center gap-8 text-center">
        <div aria-hidden="true" className="relative h-[200px] w-[220px]">
          <ChakraFlower
            size={130}
            decorative
            spin
            className="absolute top-0 left-1/2 -translate-x-1/2"
          />
          <CuppedHands
            variant="filled"
            width={200}
            decorative
            className="absolute bottom-0 left-1/2 -translate-x-1/2"
          />
        </div>
        <SplitHeading
          id="donate-heading"
          text={['EVERY HAND', 'LIFTS A LIFE']}
          highlight="LIFTS"
          split="words"
          className="text-display-l"
        />
        <DonateForm />
        <div className="flex flex-col gap-2 text-small text-fg-muted">
          <p className="font-semibold text-fg">
            80G tax benefit · 12A registered{fcra && ` · FCRA ${fcra}`}
          </p>
          <p>Foreign donors: dedicated FCRA route</p>
          <p>
            Prefer cheque or bank transfer?{' '}
            <Link
              href={`${ROUTES.contact}#donate`}
              className="inline-flex min-h-11 items-center text-fg underline underline-offset-4 hover:text-saffron"
            >
              See donation details
            </Link>
          </p>
        </div>
      </div>
    </Section>
  );
}
