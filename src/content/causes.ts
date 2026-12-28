import { wix } from './media.ts';
import type { Cause } from './types.ts';

/**
 * The five causes. Blurbs are the homepage card text; `body` and `stats` are the full cause
 * pages. Source: hothurfoundation.com, read on 2026-12-09. Only spelling and typing errors
 * were corrected (logged in docs/CONTENT_FIXES.md); wording is otherwise verbatim.
 *
 * On the legacy homepage each cause's button pointed to a different cause's page. The CTA
 * labels are kept; the links now point to the matching cause.
 */
export const causes: Cause[] = [
  {
    slug: 'crime-against-women',
    title: 'Crime Against Women',
    // The legacy page's own heading; the homepage card keeps the singular.
    pageTitle: 'Crimes Against Women',
    accent: 'saffron-violet',
    blurb:
      'Crimes against women have only increased in the past years. With all the social stigmas and taboos attached, women are not able to voice their opinions freely let alone report crimes unafraid.',
    heroStat: {
      value: 3,
      prefix: '1 in ',
      label: 'females experience physical or sexual violence in their lifetime',
      display: '1 in 3',
      source: 'UN data report',
    },
    stats: [
      {
        value: 30,
        suffix: '%',
        label: 'of women worldwide',
        description:
          'Globally about 1 in 3 (30%) of women worldwide have been subjected to either physical and/or sexual violence.',
        display: '30%',
      },
      {
        value: 27,
        suffix: '%',
        label: 'by an intimate partner',
        description:
          'Worldwide, almost one third (27%) of women aged 15-49 years who have been in a relationship report that they have been subjected to some form of physical and/or sexual violence by their intimate partner.',
        display: '27%',
      },
      {
        value: 44,
        suffix: '%',
        label: 'of the world’s illiterate women',
        description: '44% of world’s illiterate women are south Asian.',
        display: '44%',
      },
      {
        value: 52,
        suffix: '%',
        label: 'decide freely',
        description:
          'Only 52% of women married or in a union freely make their own decisions about sexual relations, contraceptive use and health care.',
        display: '52%',
      },
      {
        value: 71,
        suffix: '%',
        label: 'of trafficking victims are female',
        description:
          '71% of all human trafficking victims worldwide are females, and 3 out of 4 of these women and girls are sexually exploited.',
        display: '71%',
      },
    ],
    body: [
      {
        paragraphs: [
          'In many countries and cultures, women and girls are born into a system steeped with inequality and discrimination. However crimes and violence against women are pervasive irrespective of culture, socio-economic status, education, ethnicity, age or caste. Some practices of discrimination and violence against women such as dowry, child marriage, sati, purdah system, ill-treatment of widows, female foeticide and more have been passed down over centuries and are still practiced by many violating the basic human rights. Crimes against women have been recognised as a serious constraint to the country’s development. When a significant portion of the country is mitigated, the country cannot progress further.',
          'Crimes against women have only increased in the past years. With all the social stigmas and taboos attached, women are not able to voice their opinions freely let alone report crimes unafraid. It is not okay to be exploited and you are not alone! Contact our helpline number to seek help and guidance.',
          'According to the UN data report, 1 in 3 females experience physical or sexual violence in their lifetime, most frequently by an intimate partner.',
          'Only 52% of women married or in a union freely make their own decisions about sexual relations, contraceptive use and health care.',
          '71% of all human trafficking victims worldwide are females, and 3 out of 4 of these women and girls are sexually exploited. It is important to note that the official statistics reflect only a glimpse of the actual magnitude of crimes.',
          'Hothur Foundation is working towards a violence free future with empowered and free women by uplifting women with economic opportunities, educating children, engaging men in jobs.',
        ],
        emphasis: ['It is not okay to be exploited and you are not alone!'],
      },
      {
        heading: 'Dowry',
        paragraphs: [
          'The Dowry Prohibition Act of India (1961) defines dowry as “any property or valuable security given or agreed to be given, directly or indirectly.”',
          'The dowry system has been prevalent in India since centuries where the patriarchal society obliges the bride’s family to meet the demands of the groom or his family. Dowry has been illegal in India since the Dowry Prohibition Act, 1961 however it is widely practiced often leaving women vulnerable to domestic violence, harassment and even death.',
          'Dowry related violence arises when the groom or his family seeks continued money or goods and the bride’s family is unwilling or unable to pay. The fear of retaliation discourages abused women to report the crimes subjected to her.',
        ],
      },
      {
        heading: 'Sexual Harassment',
        paragraphs: [
          'Sexual harassment is not just rape but any mere gesture, verbal or non verbal that causes even minute discomfort. Sexual harassment can have long standing mental, emotional and psychological effects on the mind causing the victim to be traumatised or even worse, death. It can take up a number of forms such as eve teasing, staring, molestation or making snide remarks and commenting. Another common form of sexual harassment occurs in the work place.',
          'Most cases of sexual harassment go unreported due to shame, fear, blame perpetuating the occurrence of these crimes. To overcome this grave issue, children must be given education explicitly being aware about the difference between good and bad touch.',
        ],
      },
      {
        heading: 'Rape',
        paragraphs: [
          'India has seen some of the most horrifying rape statistics and stories especially during the recent years. The disclosure has led to people believing India, a country of gods and religions is no country for women. A majority of the blame can be put on the upbringing, lack of education and the experiences that are inculcated in young minds.',
          'Although men and boys experience gender based violence, women around the world are disproportionately victimised by rape and other sexual assaults. The traumatising repercussions lasting a life time.',
        ],
      },
    ],
    cta: { label: 'Learn More', href: '/causes/crime-against-women' },
    image: wix(
      '1605db_6b4986f3e93d419b9bc558f5a4b4c278~mv2.jpg',
      'A woman receiving a certificate on stage at a FICCI FLO Delhi event',
      [854, 664],
      false,
    ),
    placeholder: true,
    note: 'No cause image on the legacy site. Uses a hero carousel image as a stand-in; replace with a cause image.',
    legacyPath: '/copy-of-acid-attack-2',
  },
  {
    slug: 'acid-attack',
    title: 'Acid Attack',
    accent: 'saffron',
    blurb:
      'Acid attacks are one of the worst forms of gender based crimes that can not only be life threatening but also defile identities of the victim permanently scarring their bodies, faces, mind and soul.',
    heroStat: {
      value: 228,
      label: 'cases recorded in 2018, only ONE conviction',
      display: '228',
    },
    stats: [
      {
        value: 1000,
        suffix: '+',
        label: 'unreported each year',
        description: 'Acid attack cases go unreported each year.',
        display: '1000+',
      },
      {
        value: 25,
        prefix: '₹',
        suffix: '/ltr',
        label: 'price of acid',
        description: 'Acid is available for as less as 25 rupees per litre.',
        display: '₹25/ltr',
      },
      {
        value: 228,
        label: 'cases recorded in 2018',
        description:
          'In 2018, 228 acid attack cases were recorded out of which only ONE was convicted.',
        display: '228',
      },
      {
        value: 1,
        label: 'conviction in 2018',
        description: 'In 2018, out of 228 cases only ONE was convicted.',
        display: '1',
      },
    ],
    body: [
      {
        paragraphs: [
          'Acid attacks are one of the worst forms of gender based crimes that can not only be life threatening but also defile identities of the victim permanently scarring their bodies, faces, mind and soul. Acid attacks are often caused due to rejected marriage or sexual advances, marital discord, dowry, sadistic pleasure or just a bump in the male ego.',
          'Victims of acid attacks have been long ignored, shunned and marginalised by society and sometimes by their own families. With an insignificant and difficult recovery rate, it is a challenge to restore their true identity in medical and emotional terms, one that we take up with utmost care. In spite of all the permanent trauma and stress, more than 1000 acid attacks go unreported by the victims and their families and no law has been passed to protect these victims or against the perpetrator.',
          'The crime of acid attacks leads to fatal second and third degree burns which in most cases are not recoverable. They need intensive medical care and multiple surgeries to become as close to normal. The fight for recovery is a long and difficult one but we hope to achieve victory over violence for these brave women who have been through unimaginable things in life.',
          'Hothur Foundation CEO also champions the SKIN BANKING and Skin Donation campaign for acid attack survivors in India and is working hard to popularise this across the world; a procedure that helps save victims’ lives by replacing burnt skin with grafted one and bank the skin for acid survivors.',
        ],
        // The causes named in the first paragraph, highlighted where they stand.
        emphasis: [
          'rejected marriage or sexual advances',
          'marital discord',
          'dowry',
          'sadistic pleasure',
          'a bump in the male ego',
        ],
      },
    ],
    needsVerification: true,
    note: 'Paragraph 2 says “no law has been passed to protect these victims or against the perpetrator”. Awaiting review by the Foundation: keep the sentence as written until they confirm or correct it.',
    cta: { label: 'Support Us', href: '/causes/acid-attack' },
    image: {
      ...wix(
        '1605db_f37d7df0285043e4a21428672f258d56~mv2.jpg',
        'Black-and-white portrait of an acid attack survivor in a white kurta, eyes closed, with scarring across her face and neck',
        [1066, 1600],
        false,
      ),
      // Her face is in the upper third: where a crop (the navigation tiles) must keep in frame.
      focus: '50% 28%',
    },
    legacyPath: '/about-3',
  },
  {
    slug: 'domestic-violence',
    title: 'Domestic Violence',
    accent: 'violet',
    blurb:
      'An important thing to know about domestic violence is that it is not just physical abuse, it can be emotional, mental, psychological, verbal or any form of harassment.',
    heroStat: {
      value: 92,
      suffix: '%',
      label: 'increase in domestic violence cases during the Covid-19 pandemic',
      display: '92%',
    },
    stats: [
      {
        value: 92,
        suffix: '%',
        label: 'increase during Covid-19',
        description:
          'Increase in domestic violence cases throughout the country during Covid-19 pandemic.',
        display: '92%',
      },
      {
        value: 3,
        suffix: 'rd',
        label: 'married women',
        description:
          'Almost every third married woman has faced domestic violence by their husband.',
        display: '3rd',
      },
      {
        value: 14,
        suffix: '%',
        label: 'seek help',
        description: 'Women choose to seek help from domestic violence faced by their husband.',
        display: '14%',
      },
    ],
    // Four unheaded sections so each can carry its own `emphasis` (the cause page reads them by
    // position: the forms of abuse, why it stays hidden, changing it at the root, a safe place).
    body: [
      {
        paragraphs: [
          'Contrary to what most people believe, domestic violence is not just physical abuse, it can be emotional, mental, psychological, verbal or any form of harassment. During the covid-19 pandemic, domestic violence and gender based violence against women has emerged as a big public health threat with studies showing a 92% increase in domestic violence cases throughout the country.',
        ],
        emphasis: ['emotional', 'mental', 'psychological', 'verbal', 'any form of harassment'],
      },
      {
        paragraphs: [
          'Restrictive mobility and fear of getting caught prevent abuse victims from seeking help and reaching out to their regular support systems.',
          'Increased interaction between couples, frustration, fear, food insecurity, uncertainty, and unemployment may create a notion of inadequacy in men leading to tensions victimising women and using violence as a way to assert their authority over women.',
          'In spite of several initiations domestic violence still has a disturbing rate in India. More so during the current lockdown situation. Almost every third married woman has faced domestic violence by their husband, of which only 14% choose to seek help.',
        ],
      },
      {
        paragraphs: [
          'The foundational challenge faced by our society when it comes to domestic violence is the lack of education among children and especially the stigma attached with girls. Dealing with uneducated men and counselling them is an extremely important step in this process of overcoming the issue, as most cases of violence happen due to temper tantrums. We are trying to work at a grass-root level to educate, counsel, employ and secure men.',
          'A safe and happy upbringing of children is imperative especially by how their parents behave and treat each other. We are trying to give little boys in our schools the right message and educate them with the right knowledge of gender equality and treating all with respect.',
        ],
        emphasis: [
          'educate, counsel, employ and secure men',
          'upbringing of children',
          'gender equality',
        ],
      },
      {
        paragraphs: [
          'The fight to stop this maltreatment against women is a long one, however we must do everything possible to succour this cause. With our initiative #HothurEmpowers, Hothur Foundation aims to help victims of domestic and gender based violence get their lives back on track. Currently the foundation is sheltering these women and their children in safe homes and helping them get back to normal with psychological counselling, rehabilitative therapy, financial aid and medical treatment.',
        ],
        emphasis: [
          'psychological counselling',
          'rehabilitative therapy',
          'financial aid',
          'medical treatment',
        ],
      },
    ],
    cta: { label: 'Act Now', href: '/causes/domestic-violence' },
    image: wix(
      '1605db_ff11aa49e393493080f0080f745570a2~mv2.png',
      'Black-and-white close-up of a woman with a bruised eye covering her mouth with her hand',
      [1920, 1080],
    ),
    legacyPath: '/copy-of-acid-attack',
  },
  {
    slug: 'trafficking',
    title: 'Trafficking',
    accent: 'chakra',
    blurb:
      'Human trafficking is the illegal trade of humans for the purpose of forced labour, sexual slavery or commercial exploitation.',
    heroStat: {
      value: 80,
      suffix: '%',
      label: 'of trafficking victims are female',
      display: '80%',
    },
    stats: [
      {
        value: 10,
        suffix: ' lakh',
        label: 'cases each year',
        description: 'Cases reported each year globally.',
        display: '10 lakh',
      },
      {
        value: 1000,
        suffix: '+',
        label: 'cases in 2019',
        description:
          'In 2019 over 1000 human trafficking cases were reported while the actual victims were over 3000.',
        display: '1000+',
      },
      {
        value: 220,
        label: 'cases in Maharashtra',
        description:
          'Highest number of human trafficking cases was 220 in the state of Maharashtra.',
        display: '220',
      },
      {
        value: 80,
        suffix: '%',
        label: 'female victims',
        description: 'More than 80% of trafficking victims are female.',
        display: '80%',
      },
      {
        value: 50,
        suffix: '%',
        label: 'children',
        description: 'Over 50% of human trafficking victims are children.',
        display: '50%',
      },
    ],
    // Two unheaded sections, one per paragraph, so each carries its own `emphasis` (the cause page
    // splits them into sentences by structure: see traffickingParts()). Paragraph 1: the opening
    // statement, then the routes a recruiter uses and, last, what the migrants believe they are
    // getting. Paragraph 2: the six conditions, then the two parts of the Foundation's answer.
    body: [
      {
        paragraphs: [
          'Human trafficking can be explained as modern slavery where humans are transported deceitfully or forcefully or kidnapped for (child) labour, sexual exploitation, organ removal or for other financial benefits. Human Trafficking is an issue faced across the globe with about 10 lakh cases reported each year. Trafficking recruiters may seek migrants via the internet, local contacts, faulty employment agencies, whereas the migrants believe their transfer to be an opportunity to escape from their poor living conditions. Sex traffickers use a variety of ways to condition their victims, including subjecting them to starvation, rape, gang rape, physical abuse, beating, confinement, threats of violence toward the victim and victim’s family, forced drug use and shame.',
        ],
        emphasis: [
          'modern slavery',
          '10 lakh cases reported each year',
          'the internet',
          'local contacts',
          'faulty employment agencies',
          'an opportunity to escape from their poor living conditions',
        ],
      },
      {
        paragraphs: [
          'Adverse living conditions in countries relating to political tensions, religious oppression, natural disasters, poverty, war and globalisation are the stems for human trafficking. Hothur Foundation seeks to put an end to this crime that defrauds and exploits people who most commonly are in search of better lives by providing them with safe and stable employment opportunities and educating them towards these crimes.',
        ],
        emphasis: [
          'political tensions',
          'religious oppression',
          'natural disasters',
          'poverty',
          'war',
          'globalisation',
          'safe and stable employment opportunities',
          'educating them',
        ],
      },
    ],
    needsVerification: true,
    note: 'Two published figures differ: this page says “More than 80% of trafficking victims are female”, while the Crime Against Women page says “71% of all human trafficking victims worldwide are females”. Both are kept as published until the Foundation confirms which figure (and its source) is correct.',
    cta: { label: 'Read Now', href: '/causes/trafficking' },
    image: wix(
      '1605db_2fc1d2bf9c944141a137133d1926b7a8~mv2.jpg',
      'Black-and-white photo of hands bound with rope, gripping the bars of a cell',
      [448, 293],
    ),
    legacyPath: '/copy-of-acid-attack-1',
  },
  {
    slug: 'child-marriage',
    title: 'Child Marriage',
    accent: 'green',
    blurb: 'Child marriage has been traditionally prevalent in India and continues to this day.',
    heroStat: {
      value: 15,
      suffix: ' lakh',
      label: 'girls under 18 get married in India',
      display: '15 lakh',
    },
    stats: [
      {
        value: 15,
        suffix: ' lakh',
        label: 'girls under 18',
        description: 'A minimum of 15 lakh girls under 18 get married in India.',
        display: '15 lakh',
      },
      {
        value: 1,
        suffix: '/3',
        label: 'of the global total',
        description:
          'India has the largest number of brides in the world – one-third of the global total.',
        display: '1/3',
      },
      {
        value: 16,
        suffix: '%',
        label: 'adolescent girls married',
        description: 'Nearly 16 per cent adolescent girls aged 15-19 are currently married.',
        display: '16%',
      },
    ],
    // Three unheaded sections, one per paragraph, so each carries its own `emphasis` (the cause
    // page reads them by position, never by wording: see childMarriageParts()). Paragraph 2's
    // `emphasis` are the four things a child loses, shown as petals; `setApart` marks the one that is
    // a harm and not a right, which the page draws differently.
    body: [
      {
        paragraphs: [
          'Child marriage is a major violator of children’s rights, exposing them to the risk of violence and exploitation. Child marriage is a serious offence affecting both boys as well as girls, however, girls are more often and disproportionately hit by it.',
        ],
        emphasis: [
          'both boys as well as girls',
          'girls are more often and disproportionately hit by it',
        ],
      },
      {
        paragraphs: [
          'The minimum legal age for marriage in India is 18 years for girls and 21 years for boys. Child marriage has long standing adverse influences on the lives of young girls and henceforth on the society and community, preventing them from their right to education, health, protection, under age labour and more. The girl child is also more prone to the risk of underlying diseases and health threats with the increased chances of childbirth at a young age.',
        ],
        emphasis: ['education', 'health', 'protection', 'under age labour'],
        setApart: ['under age labour'],
      },
      {
        paragraphs: [
          'Child marriage in India is a complex socio cultural issue rooting back to stereotypes, societal norms and regressive gender based discriminatory behaviours. Hothur Foundation is trying to educate children and society about their basic rights working on a grass root level to eliminate this act of violence.',
        ],
      },
    ],
    needsVerification: true,
    note: 'The statistic “India has the largest number of brides in the world – one-third of the global total” may have meant “child brides”. It is kept as published until the Foundation confirms the wording.',
    cta: { label: 'Know More', href: '/causes/child-marriage' },
    image: wix(
      '1605db_7a20fa7d1ea24b62a5cd28c7f635688a~mv2.jpg',
      'Black-and-white photo of a young girl holding out her hands, decorated with bridal henna',
      [995, 559],
      false,
    ),
    legacyPath: '/copy-of-domestic-violence',
  },
];
