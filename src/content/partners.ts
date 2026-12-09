import { wix } from './media.ts';
import type { Partner } from './types.ts';

/**
 * "Our Associates" on the legacy homepage: six logos with no names or links. The names
 * below are read from the logo artwork, so each needs confirming with the Foundation
 * (exact legal name and the link to use).
 */
const unconfirmed = {
  needsVerification: true,
  note: 'Name read from the logo artwork; the legacy site gives no name or link. Confirm both.',
} as const;

export const partners: Partner[] = [
  {
    name: 'Meer Foundation',
    logo: wix(
      '1605db_c55864455e1a4357ad9b739162eb83b4~mv2.png',
      'Meer Foundation logo',
      [193, 157],
    ),
    ...unconfirmed,
  },
  {
    name: 'Smile Foundation',
    logo: wix(
      '1605db_b2d004175bbd4471a7751e059ce9a072~mv2.png',
      'Smile Foundation logo',
      [210, 188],
    ),
    ...unconfirmed,
  },
  {
    name: 'Save the Children',
    logo: wix(
      '1605db_57bff5d8bd1c446986c6e5d3c0c61c4e~mv2.png',
      'Save the Children logo',
      [209, 182],
    ),
    ...unconfirmed,
  },
  {
    name: 'Animal Adoption, Sri Chamarajendra Zoological Gardens, Mysore',
    logo: wix(
      '1605db_5fd785e730744c43b698bdc752d0fd78~mv2.png',
      'Animal Adoption programme logo of Sri Chamarajendra Zoological Gardens, Mysore',
      [181, 182],
    ),
    ...unconfirmed,
  },
  {
    name: 'proVISION ASIA',
    logo: wix('1605db_f08551841f634f1593d56291aa651399~mv2.png', 'proVISION ASIA logo', [249, 216]),
    ...unconfirmed,
  },
  {
    name: 'Camera Nazionale della Moda Italiana',
    logo: wix(
      '1605db_b4026fa5afd3471886091569ad61a548~mv2.png',
      'Camera Nazionale della Moda Italiana logo',
      [1248, 871],
    ),
    ...unconfirmed,
  },
];
