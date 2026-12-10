import { wix } from './media.ts';
import type { Initiative } from './types.ts';

/**
 * The three initiatives ("Latest Projects" on the legacy homepage). `summary` is the
 * homepage card text; `stats` collects every number on the initiative page.
 * Source: hothurfoundation.com/ and /initiatives/*, read on 2026-12-09.
 */
export const initiatives: Initiative[] = [
  {
    slug: 'hothur-empowers',
    title: '#HothurEmpowers',
    summary: [
      'During this difficult time, the crimes against women in their own homes and locality has risen.',
      'We are helping these ‘survivors’ of violence and abuse, just by doing the most simple thing anyone possibly could—we are listening.',
      'Followed by financial aid, shelter, counselling, therapy and support in all possible ways.',
    ],
    stats: [
      {
        value: 87,
        suffix: '%',
        label: 'never sought help',
        description:
          'About 87% of women who have experienced domestic violence or gendered violence have never sought for help.',
        display: '87%',
      },
      {
        value: 16,
        suffix: '%',
        label: 'led to acid attacks',
        description: 'About 16% of domestic violence cases in 2020 have resulted in acid attacks.',
        display: '16%',
      },
      {
        value: 85,
        suffix: '%',
        label: 'of acid attack victims are women',
        description:
          '85% of acid attack victims are women, hence, it could be easily classified as a “gendered violence”.',
        display: '85%',
      },
      {
        value: 60,
        prefix: '22–',
        suffix: '+',
        label: 'surgeries per survivor',
        description:
          'Survivors of acid and burn attacks need a minimum of 22 to a maximum of 60+ surgeries.',
        display: '22–60+',
      },
      {
        value: 6.8,
        prefix: '₹',
        suffix: ' lakh',
        decimals: 1,
        label: 'cost of care for one survivor',
        description:
          'Skin Revision procedures and facial reconstruction surgeries for acute contractures along with a supply of medications for a few months can cost up to 6.8 lacs for one survivor.',
        display: '₹6.8 lakh',
      },
    ],
    cta: { label: 'Know More', href: '/initiatives/hothur-empowers' },
    image: wix(
      '1605db_913fd2f926cf4d1b9316c81bf3ce7c62~mv2.jpg',
      'Women seated in rows at a #HothurEmpowers workshop, in front of a Hothur Foundation banner',
      [1600, 970],
      false,
    ),
    legacyPath: '/initiatives/%23hothurempowers',
  },
  {
    slug: 'hothur-nutrimeals',
    title: '#HothurNutriMeals',
    summary: [
      'The population of Bengaluru urban poverty was enumerated as 87.5 lakh. With a steep escalation after the first wave of the pandemic. The second wave, along with the imposed conditions of the lockdown will push more people into vulnerability of starvation.',
      'We are providing meals with a high nutritional value. With a projected target of 2 lakh people that the meals would reach.',
    ],
    stats: [
      {
        value: 87.5,
        suffix: ' lakh',
        decimals: 1,
        label: 'urban poor in Bengaluru',
        description: 'The population of Bengaluru urban in poverty was enumerated as 87.5 lakh.',
        display: '87.5 lakh',
      },
      {
        value: 2,
        suffix: ' lakh',
        label: 'people to reach',
        description: 'A projected target of 2 lakh people that the meals would reach.',
        display: '2 lakh',
      },
      {
        value: 60,
        suffix: '%',
        label: 'starvation in 2020',
        description: 'Percentage of starvation amongst the urban poor in Bengaluru in 2020.',
        display: '60%',
      },
      {
        value: 72,
        suffix: '%',
        label: 'estimated for 2021',
        description: 'Estimation of the scenario in 2021.',
        display: '72%',
      },
      {
        value: 15,
        suffix: '%',
        label: 'children',
        description: 'Percentage amongst the population that were children in 2020.',
        display: '15%',
      },
      {
        value: 85,
        suffix: '%',
        label: 'stopped working',
        description:
          'Recent surveys show that 85% of the poverty driven in Bengaluru had completely stopped working after the Nation wide lockdown in 2020.',
        display: '85%',
      },
      {
        value: 690,
        suffix: ' million',
        label: 'undernourished worldwide',
        description:
          'Globally, nearly 690 million people are undernourished, with about 196 million people residing in India.',
        display: '690 million',
      },
      {
        value: 196,
        suffix: ' million',
        label: 'undernourished in India',
        description: 'About 196 million undernourished people reside in India.',
        display: '196 million',
      },
    ],
    keyFigure: '87.5 lakh urban poor in Bengaluru · target 2 lakh people',
    cta: { label: 'Read More', href: '/initiatives/hothur-nutrimeals' },
    image: wix(
      '1605db_98550501d4ee4f75aee2b786f7ffa94a~mv2.jpg',
      'Women and children in an urban settlement holding plates of food beside a Hothur Foundation banner',
      [1152, 864],
      false,
    ),
    legacyPath: '/initiatives/%23hothurnutrimeals',
  },
  {
    slug: 'hothur-warriors',
    title: '#HothurWarriors',
    summary: [
      'Nurses and medical staff have become the unwitting heroes of the coronavirus pandemic, as their struggles and long hour shifts sometimes go unnoticed and unpaid, due to the current surge and lack of funds.',
      'These are the Hothur Warriors we would like to highlight in this current situation.',
      'The Hothur aid is a constructive plan to help the health care workers in a financial crisis or need in the form of a donation person to person.',
    ],
    stats: [
      {
        // The counter animates the 6; the prefix carries "1 in".
        value: 6,
        prefix: '1 in ',
        label: 'hospitalised are health workers',
        description:
          'Health workers and their families account for 1 in 6 hospitalised due to infection.',
        display: '1 in 6',
      },
    ],
    cta: { label: 'View More', href: '/initiatives/hothur-warriors' },
    image: wix(
      '1605db_791a6849450641269b1f3ee9adac79ad~mv2.jpg',
      'Group photo of patients, doctors and volunteers at a Rotary Club eye camp at R. Pampapathi Rotary Eye Hospital, Hospet',
      [3750, 2500],
      false,
    ),
    legacyPath: '/initiatives/%23hothurwarriors',
  },
];
