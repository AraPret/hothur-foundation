import { todo, type SiteSettings } from './types.ts';

/**
 * Organisation-wide settings. Source: hothurfoundation.com footer, /approvals and
 * /contact-8, read on 2026-12-09.
 */
export const siteSettings: SiteSettings = {
  name: 'Hothur Foundation',
  legalName: 'Hothur Foundation',
  founded: 2011,
  tagline: 'Every Hand Lifts a Life',
  description:
    'Hothur Foundation was founded for uplifting the economically backward and providing the challenged with educational, medical, maternity, psychological and matrimonial guidance and counselling.',
  url: 'https://www.hothurfoundation.com',
  email: 'contact@hothurfoundation.com',
  phones: [
    { label: 'Phone', e164: '+918022343741', display: '+91-80-22343741' },
    {
      label: 'Phone',
      e164: '+918022343645',
      display: '+91-80-22343645',
      needsVerification: true,
      note: 'Listed as "Phone" on /contact-8 but as "Fax" in the legacy footer. Confirm it takes voice calls.',
    },
  ],
  helplines: [
    {
      label: 'Hothur helpline',
      number: todo(
        'helpline number (the Crime Against Women page says "Contact our helpline number" but gives none)',
      ),
      placeholder: true,
      note: 'Ask the Foundation for the helpline number and its hours. Hidden on the site until set.',
    },
  ],
  offices: [
    {
      id: 'bengaluru',
      name: 'Bengaluru Office',
      kind: 'registered',
      addressLines: ['No. 1/4, 1st Floor, Batra Chambers', 'Cunningham Road'],
      city: 'Bengaluru',
      postalCode: '560052',
      region: 'Karnataka',
      country: 'India',
      lat: 12.9887,
      lng: 77.595,
      needsVerification: true,
      note: 'Coordinates are approximate (Cunningham Road). Pin the exact building before launch.',
    },
    {
      id: 'bellary',
      name: 'Bellary Office',
      kind: 'regional',
      addressLines: ['No. 185, Infantry Road, 3rd floor', 'Cantonment'],
      city: 'Bellary',
      postalCode: '583104',
      region: 'Karnataka',
      country: 'India',
      lat: 15.1465,
      lng: 76.933,
      needsVerification: true,
      note: 'Coordinates are approximate (Bellary Cantonment). Pin the exact building before launch.',
    },
    {
      id: 'hospet',
      name: 'Hospet Office',
      kind: 'regional',
      addressLines: ['Door No. 423/B, 4th Ward', 'Patel Nagar'],
      city: 'Hospet',
      postalCode: '583201',
      district: 'Bellary District',
      region: 'Karnataka',
      country: 'India',
      lat: 15.2671,
      lng: 76.3896,
      needsVerification: true,
      note: 'Coordinates are approximate (Patel Nagar). Pin the exact building before launch.',
    },
  ],
  socials: [
    {
      platform: 'instagram',
      label: 'Instagram',
      handle: '@hothurfoundation',
      href: 'https://www.instagram.com/hothurfoundation/',
    },
    {
      platform: 'x',
      label: 'X (Twitter)',
      handle: '@hothurgivesback',
      href: 'https://twitter.com/hothurgivesback',
    },
    {
      platform: 'facebook',
      label: 'Facebook',
      href: 'https://www.facebook.com/Hothur-Foundation-368379923769447',
    },
    {
      platform: 'youtube',
      label: 'YouTube',
      href: 'https://www.youtube.com/channel/UCvhlpmiMyZCVBGAwKOdz3XA',
    },
  ],
  registrations: [
    {
      id: '12a',
      label: '12A Certificate',
      value: 'DIT9 (E) BLR/12A/H-495/AABTH0326F/ITO (E) -1/VOL -2012 – 2013',
      reference:
        'U/S 12A VIDE NO. DIT9 (E) BLR/12A/H-495/AABTH0326F/ITO (E) -1/VOL -2012 – 2013 DATED 22/08/2012',
      issuer: 'Income Tax Department',
      date: '2012-08-22',
      needsVerification: true,
      note: '"DIT9 (E)" is copied as published; it may be "DIT (E)". Check against the certificate.',
    },
    {
      id: '80g',
      label: '80G Certificate',
      value: 'BLR/2017-18/80G/10061',
      reference: 'APPROVAL NO. CIT EXEMPTIONS, BLR/2017-18/80G/10061',
      issuer: 'CIT (Exemptions), Bengaluru',
    },
    { id: 'fcra', label: 'FCRA Registration Number', value: '94421690' },
    {
      id: 'darpan',
      label: 'NGO Darpan (NITI Aayog) Unique ID',
      value: 'KA2018/183564',
      issuer: 'NITI Aayog',
    },
    {
      id: 'gst',
      label: 'GST Number',
      value: '29AABTH0326FIZ0',
      needsVerification: true,
      note: 'Copied as published. The 13th character "I" may be the digit "1" (29AABTH0326F1Z0). Check against the GST certificate.',
    },
    { id: 'iec', label: 'Import and Export Code (IEC)', value: 'AABTH0326F' },
    {
      id: 'pan',
      label: 'PAN',
      value: 'AABTH0326F',
      variants: ['AABTH036F'],
      needsVerification: true,
      note: '/approvals shows "AABTH036F" (9 characters, invalid for a PAN); the 12A reference and IEC use "AABTH0326F". See master plan §17.',
    },
    { id: 'tan', label: 'Tax Number (TAN)', value: 'BLRH06044D' },
  ],
  stats: [
    { value: 730, suffix: '+', label: 'Programmes', display: '730+' },
    { value: 10.5, decimals: 1, suffix: 'M+', label: 'Beneficiaries', display: '10.5M+' },
    { value: 2011, prefix: 'Since ', format: 'plain', label: 'Giving back', display: 'Since 2011' },
    { value: 3, label: 'Offices', display: '3' },
  ],
};
