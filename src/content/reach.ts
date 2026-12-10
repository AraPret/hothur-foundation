import { projectIndia } from './indiaMap';
import type { Office } from './types';

export type PinKind = 'office' | 'programme' | 'world';

export interface MapPin {
  name: string;
  kind: PinKind;
  /** Position on the map, in INDIA_MAP viewBox units. */
  x: number;
  y: number;
  /** Which side of the pin its label goes. */
  side: 'left' | 'right';
}

export const PIN_LABEL: Record<PinKind, string> = {
  office: 'Office',
  programme: 'Programmes',
  world: 'Ara Lumière at Milan Fashion Week',
};

export const PIN_COLOR: Record<PinKind, string> = {
  office: '#FF9933',
  programme: '#4ADE80',
  world: '#9B8FE8',
};

/** Milan is off the map; the violet arc leads to this spot beside it. */
const MILAN = { x: 40, y: 150 };

/** Pins for the Reach map: the offices from site settings, then programmes and Milan. */
export function reachPins(offices: Office[]): MapPin[] {
  return [
    ...offices.map((office) => ({
      name: office.city,
      kind: 'office' as const,
      ...projectIndia(office.lat, office.lng),
      // Hospet and Bellary are neighbours: send their labels opposite ways.
      side: office.id === 'hospet' ? ('left' as const) : ('right' as const),
    })),
    { name: 'New Delhi', kind: 'programme', ...projectIndia(28.61, 77.21), side: 'right' },
    { name: 'Mumbai', kind: 'programme', ...projectIndia(19.08, 72.88), side: 'left' },
    { name: 'Milan', kind: 'world', ...MILAN, side: 'right' },
  ];
}
