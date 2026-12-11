/** Site navigation. Plain data, safe to import from server and client components. */

export interface NavLink {
  label: string;
  href: string;
}

export const ROUTES = {
  about: '/about',
  approvals: '/approvals',
  causes: '/causes',
  programmes: '/programmes',
  araLumiere: '/ara-lumiere',
  awards: '/media/awards',
  press: '/media/press',
  albums: '/media/albums',
  contact: '/contact',
  donate: '/get-involved/donate',
  volunteer: '/volunteer',
  partner: '/partner',
} as const;

/** The two header dropdowns plus four plain links, in display order (master plan §5). */
export type HeaderItem =
  | ({ type: 'link' } & NavLink)
  | { type: 'menu'; id: 'causes' | 'media'; label: string; activePrefixes: string[] };

export const HEADER_NAV: HeaderItem[] = [
  { type: 'link', label: 'About', href: ROUTES.about },
  { type: 'menu', id: 'causes', label: 'Causes', activePrefixes: ['/causes', '/initiatives'] },
  { type: 'link', label: 'Programmes', href: ROUTES.programmes },
  { type: 'link', label: 'Ara Lumière', href: ROUTES.araLumiere },
  { type: 'menu', id: 'media', label: 'Media', activePrefixes: ['/media'] },
  { type: 'link', label: 'Contact', href: ROUTES.contact },
];

/** The three calls to action shown together in the footer band. */
export const CTA_TRIAD = {
  donate: { label: 'Donate', href: ROUTES.donate },
  volunteer: { label: 'Volunteer', href: ROUTES.volunteer },
  partner: { label: 'Partner with us (CSR)', href: ROUTES.partner },
} as const;

export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: 'About',
    links: [
      { label: 'Our Story', href: ROUTES.about },
      { label: 'Leadership', href: `${ROUTES.about}#leadership` },
      { label: 'Approvals', href: ROUTES.approvals },
      { label: 'Contact', href: ROUTES.contact },
    ],
  },
  {
    title: 'Our Work',
    links: [
      { label: 'Causes', href: ROUTES.causes },
      { label: 'Programmes', href: ROUTES.programmes },
      { label: '#HothurEmpowers', href: '/initiatives/hothur-empowers' },
      { label: '#HothurNutriMeals', href: '/initiatives/hothur-nutrimeals' },
      { label: '#HothurWarriors', href: '/initiatives/hothur-warriors' },
      { label: 'Ara Lumière', href: ROUTES.araLumiere },
    ],
  },
  {
    title: 'Get Involved',
    links: [
      { label: 'Donate', href: ROUTES.donate },
      { label: 'Volunteer', href: ROUTES.volunteer },
      { label: 'Partner (CSR)', href: ROUTES.partner },
    ],
  },
  {
    title: 'Media',
    links: [
      { label: 'Awards', href: ROUTES.awards },
      { label: 'Press', href: ROUTES.press },
      { label: 'Photo Albums', href: ROUTES.albums },
    ],
  },
];

export const LEGAL_LINKS: NavLink[] = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Refund & Cancellation', href: '/refund-policy' },
  { label: 'Cookies', href: '/cookies' },
];

/** Is `href` the current page or one of its ancestors? */
export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
