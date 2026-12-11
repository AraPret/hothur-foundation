import { wix, WIX_MEDIA } from './media.ts';
import type { ContentImage, Programme } from './types.ts';

/**
 * The latest programmes, newest first, for the homepage rail. Titles, numbers and dates come
 * from hothurfoundation.com/items-1-1 and image IDs from each gallery page, read on
 * 2026-12-09. The full archive (#1–#192) migrates with the Programmes page.
 *
 * The galleries show beneficiaries (often acid attack survivors and students), so every
 * image is `consent: false` until consent is recorded.
 */

const LEGACY = '/items-1-1/';

/** Gallery photo of a named beneficiary; alt text names the programme, not the person's face. */
function photo(
  id: string,
  programme: string,
  n: number,
  size: readonly [number, number],
): ContentImage {
  return wix(
    id,
    `${programme}: photo ${n}, aid handed over in front of a Hothur Foundation banner`,
    size,
    false,
  );
}

/**
 * Further gallery images. Not yet reviewed, so the alt text only names the programme;
 * write descriptive alt text when the gallery page is built.
 */
function galleryImage(id: string, programme: string, n: number): ContentImage {
  return { src: `${WIX_MEDIA}${id}`, alt: `${programme}, gallery photo ${n}`, consent: false };
}

export const programmes: Programme[] = [
  {
    number: 200,
    slug: 'medical-aid-for-young-burn-patient',
    title: 'Medical Aid for Young Burn Patient',
    category: 'Medical aid',
    date: '2025-07',
    dateLabel: 'July 2025',
    images: [
      wix(
        '921e18_99428fd316de4520aaa5b5ce3fbb3f61~mv2.jpeg',
        'Two Hothur volunteers in navy polo shirts with a mother beside a “Celebrate Giving by Hothur Foundation and OTB – Only The Brave Foundation” banner',
        [3760, 2220],
        false,
      ),
      galleryImage(
        '921e18_5d808e0c4369404aa8aef0adc480b093~mv2.jpeg',
        'Medical Aid for Young Burn Patient',
        2,
      ),
      galleryImage(
        '921e18_6c7017891674489e92a558f18032c093~mv2.jpeg',
        'Medical Aid for Young Burn Patient',
        3,
      ),
    ],
    legacyPath: `${LEGACY}medical-aid-for-young-burn-patient-`,
  },
  {
    number: 199,
    slug: 'medical-reimbursement-for-akkayamma',
    title: 'Medical Reimbursement for Akkayamma (Acid Attack Survivor)',
    category: 'Medical aid',
    date: '2025-07',
    dateLabel: 'July 2025',
    images: [
      wix(
        '921e18_0d183d42b2334aa0a2f059c9abee3b8e~mv2.jpeg',
        'A Hothur volunteer handing a cheque to Akkayamma beside a “Celebrate Giving by Hothur Foundation and OTB – Only The Brave Foundation” banner',
        [2778, 2001],
        false,
      ),
      galleryImage(
        '921e18_3616c73664bf489b9e2b3acb9a60fbf5~mv2.jpeg',
        'Medical Reimbursement for Akkayamma',
        2,
      ),
      galleryImage(
        '921e18_9d8806fef5a2447ea1c6c4dccde60ab3~mv2.jpeg',
        'Medical Reimbursement for Akkayamma',
        3,
      ),
    ],
    legacyPath: `${LEGACY}medical-reimbursement-for-akkayamma-(acid-attack-survivor)`,
  },
  {
    number: 198,
    slug: 'scholarship-aid-kirthana-and-ananya',
    title: 'Scholarship Aid (Kirthana and Ananya)',
    category: 'Education',
    date: '2025-07',
    dateLabel: 'July 2025',
    images: [
      photo(
        '921e18_49086b22ac98425c95cfeaafec896d24~mv2.jpg',
        'Scholarship Aid (Kirthana and Ananya)',
        1,
        [2963, 2240],
      ),
      galleryImage(
        '921e18_ef2b4dab483e427eb89e44f11b74dbd7~mv2.jpg',
        'Scholarship Aid (Kirthana and Ananya)',
        2,
      ),
      galleryImage(
        '921e18_65e1c8b7f6204bfca51604bcbf8b384a~mv2.jpg',
        'Scholarship Aid (Kirthana and Ananya)',
        3,
      ),
      galleryImage(
        '921e18_0d048d44c35f4e8e97e2d993f5ae94fb~mv2.jpg',
        'Scholarship Aid (Kirthana and Ananya)',
        4,
      ),
    ],
    legacyPath: `${LEGACY}scholarship-aid-(-kirthana-and-ananya)`,
  },
  {
    number: 197,
    slug: 'scholarship-aid-bindu-v',
    title: 'Scholarship Aid (Bindu V)',
    category: 'Education',
    date: '2025-05',
    dateLabel: 'May 2025',
    images: [
      photo(
        'f68933_d3cb5678e6b647da8a7ed23357ddccb0~mv2.jpeg',
        'Scholarship Aid (Bindu V)',
        1,
        [4160, 3119],
      ),
      galleryImage(
        'f68933_7ecf6daaf3b341eda061a12d5a028722~mv2.jpeg',
        'Scholarship Aid (Bindu V)',
        2,
      ),
      galleryImage(
        'f68933_607103319351499695f6b835050205a6~mv2.jpeg',
        'Scholarship Aid (Bindu V)',
        3,
      ),
    ],
    legacyPath: `${LEGACY}scholarship-aid-(bindu-v)`,
  },
  {
    number: 196,
    slug: 'ration-kits-for-acid-attack-survivors-april-2025',
    title: '1 Month Ration Kits Distribution Program for Acid Attack Survivors',
    category: 'Relief',
    date: '2025-04',
    dateLabel: 'April 2025',
    images: [
      wix(
        'f68933_8e1bcbfaddcd4719ad78a4510974610d~mv2.jpeg',
        'Two women seated at a table with ration kit bags, beside a “Celebrate Giving by Hothur Foundation and OTB” banner',
        [960, 1280],
        false,
      ),
      ...[
        'f68933_d6600b4064844c70a4b046753c6ad636~mv2.jpeg',
        'f68933_9d39c8fe596c413e945b02be2ee48424~mv2.jpeg',
        'f68933_24eb5484c76741f0a3bd255d67bd84ba~mv2.jpeg',
        'f68933_0b2c2218e7fa4467a78bbbff68762815~mv2.jpeg',
        'f68933_bc154a115a504bb79b200672f1fe94c7~mv2.jpeg',
        'f68933_a8a29be147404847bfcda39c30cd5a69~mv2.jpeg',
        'f68933_885fb7b23a27416aaa61461e87349ce3~mv2.jpeg',
      ].map((id, i) => galleryImage(id, '1 Month Ration Kits Distribution Program', i + 2)),
    ],
    legacyPath: `${LEGACY}1-month-ration-kits-distribution-program-for-acid-attack-survivors`,
  },
  {
    number: 195,
    slug: 'medical-aid-for-maria-lilly-veronica-april-2025',
    title: 'Medical Aid for Maria Lilly Veronica (Acid Attack Survivor)',
    category: 'Medical aid',
    date: '2025-04',
    dateLabel: 'April 2025',
    images: [
      photo(
        'f68933_8e792e9698ec46d38cbcaf61b72603c2~mv2.jpeg',
        'Medical Aid for Maria Lilly Veronica',
        1,
        [4160, 3119],
      ),
      galleryImage(
        'f68933_6aa3534c8ee34b90bd024745c2a66dce~mv2.jpeg',
        'Medical Aid for Maria Lilly Veronica',
        2,
      ),
      galleryImage(
        'f68933_c57728e8c7c84e91930be72eeb063bf4~mv2.jpeg',
        'Medical Aid for Maria Lilly Veronica',
        3,
      ),
    ],
    legacyPath: `${LEGACY}medical-aid-for-maria-lilly-veronica-(acid-attack-survivor)`,
  },
  {
    number: 194,
    slug: 'medical-aid-for-manjula-st-johns-hospital',
    title: 'Medical Aid for Manjula (Acid Attack Survivor) at St. John’s Hospital',
    category: 'Medical aid',
    date: '2025-04',
    dateLabel: 'April 2025',
    images: [
      photo(
        'f68933_e7f2f6e0d39049b383097e7a91ab917f~mv2.jpeg',
        'Medical Aid for Manjula at St. John’s Hospital',
        1,
        [823, 672],
      ),
      galleryImage(
        'f68933_9f06c4b6644f4c2fbfe13a61e0c9f8ba~mv2.jpeg',
        'Medical Aid for Manjula at St. John’s Hospital',
        2,
      ),
      galleryImage(
        'f68933_c97ac75439904aecb31ef7020e1d7f1b~mv2.jpeg',
        'Medical Aid for Manjula at St. John’s Hospital',
        3,
      ),
      galleryImage(
        'f68933_b89e9b8354b64ac48aaced95af1431e0~mv2.jpeg',
        'Medical Aid for Manjula at St. John’s Hospital',
        4,
      ),
    ],
    legacyPath: `${LEGACY}medical-aid-for-manjula-(acid-attack-survivor)-at-st.-john's-hospital`,
  },
  {
    number: 193,
    slug: 'medical-aid-for-anthonyamma-st-johns-hospital',
    title: 'Medical Aid for Anthonyamma (Acid Attack Survivor) at St. John’s Hospital',
    category: 'Medical aid',
    date: '2025-04',
    dateLabel: 'April 2025',
    images: [
      photo(
        'f68933_d23ecbcf0f8b4f2bb81afecbdbc308b0~mv2.jpeg',
        'Medical Aid for Anthonyamma at St. John’s Hospital',
        1,
        [2904, 3212],
      ),
      ...[
        'f68933_d9a8969597de4bfbb770e9c4a1b4bf54~mv2.jpeg',
        'f68933_600e9fd779e04d5282a0dbb3bd18737b~mv2.jpeg',
        'f68933_7e6aac7000994de497004a16e14c40a9~mv2.jpeg',
        'f68933_172852b734724900b8f1b55d6c8c049a~mv2.jpeg',
      ].map((id, i) =>
        galleryImage(id, 'Medical Aid for Anthonyamma at St. John’s Hospital', i + 2),
      ),
    ],
    legacyPath: `${LEGACY}medical-aid-for-anthonyamma-(acid-attack-survivor)-at-st.-john's-hospital`,
  },
];
