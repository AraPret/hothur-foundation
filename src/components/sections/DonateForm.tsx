'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { buttonVariants } from '@/components/ui/button-variants';
import { ROUTES } from '@/content/navigation';
import { cn } from '@/lib/utils';

const AMOUNTS = [500, 1000, 2500];
const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const CHIP =
  'relative flex min-h-12 cursor-pointer items-center rounded-pill border border-input px-5 font-semibold transition-colors hover:border-saffron has-checked:border-saffron has-checked:bg-saffron has-checked:text-brand-navy has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-chakra';

/**
 * Amount picker. Native radios, so it needs no library and still works (preset amounts) without
 * JavaScript. Only the amount ever goes in the URL: no personal details.
 */
export function DonateForm() {
  const router = useRouter();
  const [choice, setChoice] = useState('1000');
  const [custom, setCustom] = useState('');
  const isCustom = choice === 'custom';

  const onSubmit = (event: FormEvent) => {
    event.preventDefault(); // runs only once the browser's own validation has passed
    const amount = Math.floor(Number(isCustom ? custom : choice));
    if (amount > 0) router.push(`${ROUTES.donate}?amount=${amount}`);
  };

  return (
    <form
      action={ROUTES.donate}
      method="get"
      onSubmit={onSubmit}
      className="flex flex-col items-center gap-6"
    >
      <fieldset>
        <legend className="sr-only">Donation amount in rupees</legend>
        <div className="flex flex-wrap justify-center gap-3">
          {[...AMOUNTS.map(String), 'custom'].map((value) => (
            <label key={value} className={CHIP}>
              <input
                type="radio"
                name="amount"
                value={value}
                checked={choice === value}
                onChange={() => setChoice(value)}
                className="absolute inset-0 size-full cursor-pointer appearance-none rounded-pill outline-none"
              />
              {value === 'custom' ? 'Custom' : inr.format(Number(value))}
            </label>
          ))}
        </div>
      </fieldset>
      {isCustom && (
        <label className="flex flex-col items-center gap-2 text-small">
          Your amount (₹)
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={10_000_000}
            step={1}
            required
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            className="h-12 w-44 rounded-input border border-input bg-transparent px-4 text-center text-body focus-visible:outline-2 focus-visible:outline-chakra"
          />
        </label>
      )}
      <button
        type="submit"
        data-cursor="Donate"
        className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'rounded-pill px-12')}
      >
        Donate now
      </button>
    </form>
  );
}
