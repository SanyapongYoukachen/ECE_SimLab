import type { Metadata } from 'next';
import { TOPICS, topicPath, type Topic, type TopicModule } from '@/lib/topics';
import { MESSAGES } from '@/lib/i18n/messages';

/**
 * Search metadata for every page, in one place. Titles and descriptions
 * target the specific queries students type for coursework ("Wheatstone
 * bridge simulator", "convolution visualizer", "power factor phasor") rather
 * than only head terms like "circuit simulator", where established tools
 * (CircuitLab, EveryCircuit, PhET, Falstad) dominate.
 *
 * The site URL comes from NEXT_PUBLIC_SITE_URL so a custom domain needs no
 * code change; the default is the production Vercel deployment.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ece-sim-lab.vercel.app'
).replace(/\/$/, '');
export const SITE_NAME = 'ECE Labsim';

export type SeoPage =
  | 'home'
  | 'convolution'
  | 'fourier'
  | 'ac'
  | 'circuits'
  | 'sensors'
  | 'simulator'
  | 'electronics'
  | 'actuators'
  | 'machines';

interface PageSeo {
  readonly path: string;
  /** ≤ ~60 characters with the " | ECE Labsim" suffix where possible. */
  readonly title: string;
  /** ~150–160 characters: what a student gets, in the words they search with. */
  readonly description: string;
  readonly keywords: readonly string[];
  /** Concepts for schema.org `teaches`. */
  readonly teaches: readonly string[];
  /** Priority hint for the sitemap. */
  readonly priority: number;
}

export const SEO: Readonly<Record<SeoPage, PageSeo>> = {
  home: {
    path: '/',
    title: 'Free Circuit & Signal Simulators | ECE Labsim',
    description:
      'Learn electrical engineering with 9 free interactive labs: circuits, signals, sensors, electronics, actuators and electrical machines, in English and Thai.',
    keywords: [
      'circuit simulator',
      'online circuit simulator',
      'signal graph',
      'signals and systems',
      'interactive simulation',
      'sensor simulator',
      'electronics simulator',
      'electrical engineering',
      'ECE',
      'จำลองวงจร',
      'จำลองวงจรไฟฟ้า ออนไลน์',
      'สัญญาณและระบบ',
    ],
    teaches: [
      'Convolution',
      'Fourier transform',
      'AC circuits',
      'DC circuits',
      'Sensors',
      'Wheatstone bridge',
      'Semiconductor electronics',
      'Actuators',
      'Electrical machines',
    ],
    priority: 1,
  },
  convolution: {
    path: '/convolution',
    title: 'Convolution Visualizer: Step-by-Step Simulation',
    description:
      'Understand discrete convolution by editing signals and watching a kernel flip and slide. See each calculation live, then test your understanding with a short quiz.',
    keywords: [
      'convolution visualizer',
      'discrete convolution',
      'graphical convolution',
      'convolution animation',
      'signals and systems',
      'impulse response',
      'คอนโวลูชัน',
    ],
    teaches: ['Discrete-time convolution', 'Impulse response', 'Moving-average filter'],
    priority: 0.9,
  },
  fourier: {
    path: '/fourier',
    title: 'Fourier Transform & FFT Spectrum Explorer',
    description:
      'Explore the Fourier transform with linked waveforms and FFT spectra. Hear signals, compare window functions and discover spectral leakage in a free interactive lab.',
    keywords: [
      'Fourier transform',
      'FFT',
      'frequency spectrum',
      'spectral leakage',
      'window function',
      'signal graph',
      'การแปลงฟูริเยร์',
    ],
    teaches: [
      'Discrete Fourier transform',
      'Spectral leakage',
      'Window functions',
      'Nyquist frequency',
    ],
    priority: 0.9,
  },
  ac: {
    path: '/ac',
    title: 'AC Circuit Labs: Generators, RMS & Three Phase',
    description:
      'Learn AC circuits with free interactive labs on generators, RMS voltage, phasors, power factor and three-phase supply. Explore worked examples and check your skills.',
    keywords: [
      'AC circuit simulator',
      'AC generator simulation',
      'three phase',
      'star delta connection',
      'RMS voltage',
      'phasor diagram',
      'power factor',
      'leading and lagging current',
      'RLC circuit',
      'power triangle',
      'วงจรไฟฟ้ากระแสสลับ',
      'ตัวประกอบกำลัง',
    ],
    teaches: [
      'AC generator',
      'Three-phase power',
      'RMS value',
      'Phasors',
      'Impedance',
      'Power factor',
      'Series resonance',
    ],
    priority: 0.9,
  },
  circuits: {
    path: '/circuits',
    title: 'DC Circuit Labs: Ohm’s Law & Circuit Analysis',
    description:
      'Learn DC circuit analysis with interactive labs on Ohm’s law, resistor networks, voltage dividers, Thévenin equivalents and mesh analysis, with worked examples.',
    keywords: [
      'DC circuit simulator',
      "Ohm's law",
      'voltage divider',
      'series and parallel resistors',
      'I-V graph',
      'Thevenin equivalent',
      'Norton equivalent',
      'maximum power transfer',
      'mesh analysis',
      'nodal analysis',
      'วงจรสมมูลเทวินิน',
      'การวิเคราะห์เมช',
      'วงจรไฟฟ้ากระแสตรง',
      'กฎของโอห์ม',
    ],
    teaches: [
      "Ohm's law",
      'Series and parallel resistance',
      'Voltage divider',
      'Thévenin and Norton equivalents',
      'Maximum power transfer',
      'Mesh and nodal analysis',
    ],
    priority: 0.9,
  },
  sensors: {
    path: '/sensors',
    title: 'LDR & Thermistor Simulator: How Sensors Work',
    description:
      'Discover how light and temperature become electrical signals. Explore LDRs, NTC thermistors, voltage dividers and ADC readings in a free interactive sensor lab.',
    keywords: [
      'sensor simulator',
      'how sensors work',
      'LDR',
      'light dependent resistor',
      'photoresistor',
      'NTC thermistor',
      'thermistor simulator',
      'voltage divider sensor',
      'ADC',
      'เซนเซอร์',
      'ตัวต้านทานไวแสง',
      'เทอร์มิสเตอร์',
    ],
    teaches: [
      'Photoconductivity',
      'Band gap',
      'NTC thermistor',
      'Voltage divider',
      'Analog-to-digital conversion',
    ],
    priority: 0.9,
  },
  simulator: {
    path: '/simulator',
    title: 'Wheatstone Bridge Simulator & Sensor Lab',
    description:
      'Balance a Wheatstone bridge and watch current flow. Compare quarter, half and full bridges with light, temperature and strain sensors in a free interactive lab.',
    keywords: [
      'Wheatstone bridge simulator',
      'circuit simulator',
      'strain gauge bridge',
      'quarter half full bridge',
      'thermistor',
      'LDR',
      'RTD Pt100',
      'บริดจ์วีตสโตน',
      'จำลองวงจร',
    ],
    teaches: ['Wheatstone bridge', 'Bridge balance', 'Resistive sensors', 'Strain gauge bridges'],
    priority: 0.9,
  },
  electronics: {
    path: '/electronics',
    title: 'Electronics Labs: Diodes, BJTs & Amplifiers',
    description:
      'Learn electronics through interactive P-N junction, diode, BJT transistor and amplifier labs. Explore device behavior, worked examples and quizzes at your own pace.',
    keywords: [
      'electronics simulator',
      'semiconductor simulation',
      'pn junction',
      'diode simulator',
      'transistor simulator',
      'common emitter amplifier',
      'อิเล็กทรอนิกส์',
      'สารกึ่งตัวนำ',
    ],
    teaches: ['P-N junction', 'Diodes', 'Bipolar junction transistor', 'Common-emitter amplifier'],
    priority: 0.9,
  },
  actuators: {
    path: '/actuators',
    title: 'Actuator Simulator — DC Motor, Stepper Motor & Relay',
    description:
      'Interactive actuators: a DC motor with back-EMF and PWM speed control, a stepper motor stepping through its coil sequence, and a relay switching its NO/NC contacts.',
    keywords: [
      'DC motor simulator',
      'stepper motor simulator',
      'relay simulator',
      'actuator simulator',
      'motor torque speed curve',
      'full step half step',
      'relay pull-in current',
      'มอเตอร์ไฟตรง',
      'มอเตอร์สเตป',
      'รีเลย์',
    ],
    teaches: [
      'DC motor steady state',
      'Armature circuit',
      'Torque-speed balance',
      'Stepper motor sequencing',
      'Relay pull-in current',
    ],
    priority: 0.9,
  },
  machines: {
    path: '/machines',
    title: 'Electrical Machines Simulator: See Inside, Model, Use',
    description:
      'Interactive electrical machines for students: open each machine up and watch it run, see why it works, model it as a circuit and use it on its performance curves.',
    keywords: [
      'electrical machines simulator',
      'transformer simulator',
      'electrical machines',
      'equivalent circuit',
      'transformer tests',
      'induction motor simulator',
      'torque speed curve',
      'เครื่องจักรกลไฟฟ้า',
      'หม้อแปลงไฟฟ้า',
      'มอเตอร์เหนี่ยวนำ',
    ],
    teaches: [
      'Transformers',
      'Induction motors',
      'Equivalent circuits',
      'Machine testing',
      'Regulation and efficiency',
      'Torque–speed characteristics',
    ],
    priority: 0.9,
  },
};

export const VERIFY_SEO = {
  path: '/verify',
  title: 'Verify a Student Quiz Attempt',
  description:
    'Check an ECE Labsim quiz attempt code against a student’s name, score and completion time. A browser-based tool for reviewing learning results.',
};

/** One source for canonical URLs, search snippets and both social platforms. */
function searchMetadata(
  seo: Pick<PageSeo, 'path' | 'title' | 'description'> & { readonly keywords?: readonly string[] },
  { home = false, index = true }: { home?: boolean; index?: boolean } = {}
): Metadata {
  const canonical = `${SITE_URL}${seo.path === '/' ? '' : seo.path}`;
  const title = home ? seo.title : `${seo.title} | ${SITE_NAME}`;
  const image = {
    url: `${seo.path === '/' ? '' : seo.path}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: title,
  };
  return {
    title: { absolute: title },
    description: seo.description,
    keywords: [...(seo.keywords ?? [])],
    alternates: { canonical },
    robots: {
      index,
      follow: index,
      ...(index
        ? { googleBot: { index: true, follow: true, 'max-image-preview': 'large' as const } }
        : {}),
    },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      url: canonical,
      title,
      description: seo.description,
      locale: 'en_US',
      alternateLocale: ['th_TH'],
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: seo.description,
      images: [image],
    },
  };
}

export function pageMetadata(page: SeoPage): Metadata {
  return searchMetadata(SEO[page], { home: page === 'home' });
}

/** Utility page; keep student-result verification out of search results. */
export function verificationMetadata(): Metadata {
  return searchMetadata(VERIFY_SEO, { index: false });
}

/**
 * schema.org structured data for a module page, one object per <JsonLd>:
 * the free, browser-based learning resource itself, its breadcrumb
 * (Home › module) and the FAQ from its About section, which is visible
 * on the page.
 */
export function moduleJsonLd(page: Exclude<SeoPage, 'home'>): Record<string, unknown>[] {
  const seo = SEO[page];
  const url = `${SITE_URL}${seo.path}`;
  const topics = Object.hasOwn(TOPICS, page) ? TOPICS[page as TopicModule] : undefined;
  return [
    {
      '@context': 'https://schema.org',
      '@type': topics
        ? ['CollectionPage', 'LearningResource']
        : ['LearningResource', 'WebApplication'],
      '@id': `${url}#resource`,
      name: seo.title,
      description: seo.description,
      url,
      inLanguage: ['en', 'th'],
      isAccessibleForFree: true,
      learningResourceType: topics ? 'Interactive lab collection' : 'Interactive simulation',
      educationalLevel: 'Undergraduate',
      audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
      teaches: [...seo.teaches],
      keywords: seo.keywords.join(', '),
      ...(topics
        ? {
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: topics.length,
              itemListElement: topics.map((topic, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: topic.text.en.nav,
                url: `${SITE_URL}${topicPath(topic)}`,
              })),
            },
          }
        : {
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Any (runs in a web browser)',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          }),
      image: `${url}/opengraph-image`,
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': url,
        breadcrumb: { '@id': `${url}#breadcrumbs` },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumbs`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: MESSAGES.en.landing.modules[page].title,
          item: url,
        },
      ],
    },
    faqJsonLd(url, MESSAGES.en.about[page].faq),
  ];
}

/** The FAQ a page shows, tied to that page's learning resource. */
function faqJsonLd(
  url: string,
  faq: readonly { readonly q: string; readonly a: string }[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    isPartOf: { '@id': `${url}#resource` },
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/** The landing page: the site itself plus the list of modules. */
export function siteJsonLd(): Record<string, unknown>[] {
  const modules = (
    [
      'circuits',
      'ac',
      'electronics',
      'convolution',
      'fourier',
      'sensors',
      'simulator',
      'actuators',
      'machines',
    ] as const
  ).map((page, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    url: `${SITE_URL}${SEO[page].path}`,
    name: MESSAGES.en.landing.modules[page].title,
  }));
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SEO.home.description,
      inLanguage: ['en', 'th'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${SITE_URL}/#page`,
      name: SEO.home.title,
      description: SEO.home.description,
      url: `${SITE_URL}/`,
      inLanguage: ['en', 'th'],
      isPartOf: { '@id': `${SITE_URL}/#website` },
      mainEntity: { '@id': `${SITE_URL}/#labs` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${SITE_URL}/#labs`,
      name: `${SITE_NAME} interactive labs`,
      numberOfItems: modules.length,
      itemListElement: modules,
    },
  ];
}

// ---------------------------------------------------------------------------
// Topic pages (/ac/three-phase, /circuits/thevenin-norton, …)
// ---------------------------------------------------------------------------

/** Metadata for a topic page: its own title, description and canonical URL. */
export function topicMetadata(topic: Topic): Metadata {
  return searchMetadata({ ...topic.seo, path: topicPath(topic) });
}

/**
 * Structured data for a topic page: the learning resource itself, its
 * breadcrumb trail (Home › module › topic) and its FAQ, all describing
 * text that is visible on the page.
 */
export function topicJsonLd(topic: Topic): Record<string, unknown>[] {
  const url = `${SITE_URL}${topicPath(topic)}`;
  const hub = SEO[topic.module];
  const en = topic.text.en;
  return [
    {
      '@context': 'https://schema.org',
      '@type': ['LearningResource', 'WebApplication'],
      '@id': `${url}#resource`,
      mainEntityOfPage: url,
      image: `${url}/opengraph-image`,
      name: en.h1,
      headline: en.h1,
      description: topic.seo.description,
      url,
      inLanguage: ['en', 'th'],
      isAccessibleForFree: true,
      learningResourceType: ['Interactive simulation', 'Worked example'],
      educationalLevel: 'Undergraduate',
      audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
      teaches: [...topic.seo.teaches],
      keywords: topic.seo.keywords.join(', '),
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any (runs in a web browser)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      isPartOf: {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}${hub.path}#resource`,
        name: hub.title,
        url: `${SITE_URL}${hub.path}`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumbs`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE_URL },
        {
          '@type': 'ListItem',
          position: 2,
          name: MESSAGES.en.landing.modules[topic.module].title,
          item: `${SITE_URL}${hub.path}`,
        },
        { '@type': 'ListItem', position: 3, name: en.nav, item: url },
      ],
    },
    faqJsonLd(url, en.faq),
  ];
}
