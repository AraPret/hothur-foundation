import type { CSSProperties } from 'react';

import { PIN_COLOR, PIN_LABEL, type MapPin } from '@/content/reach';
import { cn } from '@/lib/utils';

/** A glowing dot with its place name, centred on its (0 × 0) anchor. */
export function MapPinLabel({ pin }: { pin: MapPin }) {
  return (
    <span className="relative block" style={{ '--pin': PIN_COLOR[pin.kind] } as CSSProperties}>
      <span
        aria-hidden="true"
        className="absolute size-2.5 -translate-1/2 rounded-pill bg-[var(--pin)] shadow-[0_0_12px_3px_var(--pin)]"
      />
      <span
        className={cn(
          'absolute top-0 -translate-y-1/2 rounded-sm bg-brand-navy/80 px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-brand-ivory',
          pin.side === 'left' ? 'right-3' : 'left-3',
        )}
      >
        {pin.name}
        <span className="sr-only">: {PIN_LABEL[pin.kind]}</span>
      </span>
    </span>
  );
}
