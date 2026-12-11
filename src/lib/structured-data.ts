import type { Leader, Office, SiteSettings } from '@/content/types';
import { getSiteUrl, SITE_NAME } from '@/lib/seo';

const address = (office: Office) => ({
  '@type': 'PostalAddress',
  streetAddress: office.addressLines.join(', '),
  addressLocality: office.city,
  postalCode: office.postalCode,
  addressRegion: office.region,
  addressCountry: 'IN',
});

/** schema.org description of the Foundation and the site, for search engines. */
export function homeStructuredData(site: SiteSettings, leaders: Leader[]) {
  const base = getSiteUrl().origin;
  const registered = site.offices.find((office) => office.kind === 'registered');
  const person = (leader: Leader) => ({
    '@type': 'Person',
    name: leader.name,
    jobTitle: leader.title,
  });
  // Only the Founder Trustee founded it; the other leaders are members.
  const founders = leaders.filter((leader) => leader.title.startsWith('Founder'));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NGO',
        '@id': `${base}/#organization`,
        name: site.name,
        url: base,
        logo: `${base}/brand/hothur-logo.png`,
        description: site.description,
        foundingDate: String(site.founded),
        founder: founders.map(person),
        member: leaders.filter((leader) => !founders.includes(leader)).map(person),
        address: registered && address(registered),
        location: site.offices
          .filter((office) => office !== registered)
          .map((office) => ({ '@type': 'Place', name: office.name, address: address(office) })),
        email: site.email,
        telephone: site.phones[0]?.e164,
        sameAs: site.socials.map((social) => social.href),
      },
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        name: SITE_NAME,
        url: base,
        inLanguage: 'en-IN',
        publisher: { '@id': `${base}/#organization` },
        // /?q=… opens the search dialog (see HeaderClient).
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${base}/?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}
