'use client';

import { useId, useState, type CSSProperties } from 'react';

import { cn } from '@/lib/utils';

import { Bloom } from './Bloom';
import { AGE_LINE, ageStatus, ageValueText, openPetals } from './child-marriage-parts';
import { useHydrated } from './useMeasured';

/** Where `age` sits along the track, 0–1. */
const at = (age: number) => (age - AGE_LINE.min) / (AGE_LINE.max - AGE_LINE.min);
const AGES = Array.from({ length: AGE_LINE.max - AGE_LINE.min + 1 }, (_, i) => AGE_LINE.min + i);

/**
 * The age line: a native range input from 10 to 25, marked at the legal minimum ages. Moving it
 * opens the flower petal by petal (fully open only from the highest minimum), and two short labels
 * say whether the age meets each minimum. It explains the law; it is not a quiz and never asks the
 * visitor's age. It starts at the start of the line and nothing moves by itself.
 *
 * Screen readers hear the change once, from the slider's own aria-valuetext ("18 years: meets the
 * legal minimum for girls, below it for boys"); the labels below are plain text, not a live region.
 *
 * Without JavaScript the slider would move and change nothing, so the server HTML shows the scale
 * and its marks only; the control appears once the page's script runs.
 */
export function AgeLine({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const [age, setAge] = useState<number>(AGE_LINE.min);
  const id = useId();
  const status = ageStatus(age);

  return (
    <div
      data-age-line=""
      data-age={age}
      className={cn(
        'grid items-center gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14',
        className,
      )}
    >
      <div className="mx-auto w-[min(64vw,17rem)] md:w-full md:max-w-[22rem]">
        <Bloom open={openPetals(age)} />
      </div>

      <div className="flex flex-col gap-6">
        {hydrated && (
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor={id} className="text-small font-medium text-fg-muted">
              Age at marriage
            </label>
            <span
              aria-hidden="true"
              data-age-value=""
              className="font-display text-[clamp(2.25rem,4vw,3.25rem)] leading-none font-semibold text-fg tabular-nums"
            >
              {age}
              <span className="ml-2 text-body font-normal text-fg-muted">years</span>
            </span>
          </div>
        )}

        <div className="relative pb-16">
          {hydrated ? (
            <input
              id={id}
              type="range"
              min={AGE_LINE.min}
              max={AGE_LINE.max}
              step={1}
              value={age}
              onChange={(event) => setAge(Number(event.currentTarget.value))}
              aria-valuetext={ageValueText(age)}
              data-age-input=""
              className="age-range"
              style={{ '--fill': `${at(age) * 100}%` } as CSSProperties}
            />
          ) : (
            <div aria-hidden="true" className="age-range-static" />
          )}
          <Scale />
        </div>

        {hydrated ? (
          <ul data-age-status="" className="grid gap-3 sm:grid-cols-2">
            {status.map(({ who, age: minimum, meets }) => (
              <li
                key={who}
                data-who={who}
                data-meets={meets ? '' : undefined}
                className={cn(
                  'flex min-h-11 items-start gap-3 rounded-input border px-4 py-3 transition-colors duration-300 motion-reduce:transition-none',
                  meets
                    ? 'border-[color-mix(in_srgb,var(--a2)_55%,transparent)] bg-[color-mix(in_srgb,var(--a2)_10%,transparent)]'
                    : 'border-border',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-1.5 size-3 shrink-0 rounded-full border-2 border-[var(--a2)] transition-colors duration-300 motion-reduce:transition-none',
                    meets ? 'bg-[var(--a2)]' : 'bg-transparent',
                  )}
                />
                <span className="text-body text-fg">
                  <span className="font-semibold capitalize">{who}</span>
                  <span className="block text-small text-fg-muted">
                    {meets ? 'Meets' : 'Below'} the legal minimum of {minimum}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="grid gap-2 text-body text-fg-muted">
            {AGE_LINE.minimums.map(({ who, age: minimum }) => (
              <li key={who}>
                <span className="font-semibold text-fg tabular-nums">{minimum}</span>: legal minimum
                for {who}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/**
 * The scale under the track: a tick for every year, the two ends, and the legal minimums marked
 * and named. Decorative: the slider's value text and the labels carry the same information.
 */
function Scale() {
  const marks = new Map<number, string>(AGE_LINE.minimums.map((m) => [m.age, m.who]));
  // The native thumb's centre runs from half a thumb in to half a thumb from the end.
  const left = (age: number) => `calc(var(--thumb) / 2 + (100% - var(--thumb)) * ${at(age)})`;

  return (
    <div
      aria-hidden="true"
      data-age-scale=""
      className="age-scale pointer-events-none absolute inset-x-0 top-11"
    >
      {AGES.map((age) => {
        const who = marks.get(age);
        const end = age === AGE_LINE.min || age === AGE_LINE.max;
        return (
          <span
            key={age}
            data-age-tick={age}
            data-mark={who ? '' : undefined}
            className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
            style={{ left: left(age) }}
          >
            <span
              className={cn(
                'w-px',
                who ? 'h-4 w-0.5 bg-[var(--a2)]' : end ? 'h-3 bg-fg/50' : 'h-2 bg-fg/25',
              )}
            />
            {(who || end) && (
              <span
                className={cn(
                  'mt-1.5 text-center text-small leading-tight tabular-nums',
                  who ? 'font-semibold text-fg' : 'text-fg-muted',
                )}
              >
                {age}
                {who && <span className="block font-normal text-fg-muted capitalize">{who}</span>}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
