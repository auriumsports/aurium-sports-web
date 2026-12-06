import { site } from '@/data/site';
import { trainingLocations, type TrainingLocation } from '@/data/schedule';

export interface FAQItem {
  question: string;
  answer: string;
}

const SAME_AS_URLS = [
  site.url,
  ...site.alternateDomains,
  site.instagram,
  site.facebook,
  site.tiktok,
  site.youtube,
  site.linkedin,
  site.googleReviewUrl,
  site.osmUrl,
];

const AREA_SERVED = [
  { '@type': 'City', name: 'Kathmandu' },
  { '@type': 'City', name: 'Lalitpur' },
  { '@type': 'City', name: 'Bhaktapur' },
  { '@type': 'Country', name: 'Nepal' },
];

const HQ_ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: 'House No. 41/11 Ka, Matakumari Marg, Baneshwor Height',
  addressLocality: 'Kathmandu',
  addressRegion: 'Bagmati Province',
  postalCode: '44600',
  addressCountry: 'NP',
};

const HQ_GEO = {
  '@type': 'GeoCoordinates',
  latitude: 27.6915,
  longitude: 85.334,
};

function buildHubEntity(loc: TrainingLocation) {
  const locUrl = `${site.url}/locations/${loc.slug}`;
  return {
    '@type': ['SportsActivityLocation', 'SportsOrganization'],
    '@id': `${locUrl}#location`,
    name: `${site.name} — ${loc.name}`,
    alternateName: `${site.academyName} (${loc.neighborhood}, ${loc.city})`,
    description: loc.intro,
    url: locUrl,
    image: `${site.url}${loc.image}`,
    telephone: site.phone,
    email: site.email,
    parentOrganization: {
      '@id': `${site.url}/#organization`,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: loc.address,
      addressLocality: loc.city,
      addressRegion: 'Bagmati Province',
      postalCode: loc.postalCode,
      addressCountry: 'NP',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: loc.geo.latitude,
      longitude: loc.geo.longitude,
    },
    areaServed: {
      '@type': 'City',
      name: loc.city,
    },
  };
}

/**
 * Root multi-type Schema.org @graph injected once in RootLayout.
 * Combines SportsOrganization + SportsActivityLocation + EducationalOrganization
 * alongside all 5 Kathmandu Valley training hubs, Founder Person, and WebSite.
 */
export function getRootSchemaGraph() {
  const hubEntities = trainingLocations.map((loc) => buildHubEntity(loc));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': [
          'SportsOrganization',
          'SportsActivityLocation',
          'EducationalOrganization',
        ],
        '@id': `${site.url}/#organization`,
        name: site.name,
        alternateName: [site.academyName, 'Aurium Sports Pvt. Ltd.'],
        legalName: site.legalName,
        url: site.url,
        logo: {
          '@type': 'ImageObject',
          '@id': `${site.url}/#logo`,
          url: `${site.url}/images/logo-512.png`,
          width: 512,
          height: 512,
        },
        image: `${site.url}/images/hero-himalaya.jpg`,
        description: site.description,
        foundingDate: '2021',
        founder: {
          '@id': `${site.url}/#founder`,
        },
        address: HQ_ADDRESS,
        geo: HQ_GEO,
        telephone: site.phone,
        email: site.email,
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: site.phone,
            email: site.email,
            contactType: 'customer support',
            areaServed: 'NP',
            availableLanguage: ['English', 'Nepali'],
          },
          {
            '@type': 'ContactPoint',
            telephone: site.phone,
            email: site.secondaryEmail,
            contactType: 'admissions',
            areaServed: 'NP',
            availableLanguage: ['English', 'Nepali'],
          },
        ],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ],
            opens: '06:00',
            closes: '19:00',
          },
        ],
        sameAs: SAME_AS_URLS,
        sport: ['Association Football', 'Futsal', 'Basketball', 'Cricket'],
        areaServed: AREA_SERVED,
        location: hubEntities.map((hub) => ({ '@id': hub['@id'] })),
        subOrganization: [
          {
            '@type': ['SportsOrganization', 'EducationalOrganization'],
            '@id': `${site.url}/#academy`,
            name: site.academyName,
            description:
              'The grassroots football and youth athletic development academy of Aurium Sports across Kathmandu, Lalitpur, and Bhaktapur (Ages 3–16).',
            url: `${site.url}/programs`,
            parentOrganization: { '@id': `${site.url}/#organization` },
          },
          ...hubEntities.map((hub) => ({ '@id': hub['@id'] })),
        ],
        knowsAbout: [
          'Youth Football Academy Nepal',
          'Grassroots Football Development Kathmandu',
          'Kids Football Training Kathmandu, Lalitpur & Bhaktapur',
          'Girls Football Development Nepal',
          'Goalkeeper Training Nepal',
          'Aurium SportsEd School PE & ECA Partnerships',
          'Sports for Mental Health (B.U.S.T. Framework)',
          'NextSportz Analytics & TPR Player Cards',
          'International Youth Football Tournaments (Dana Cup, Norway Cup, Yangshuo Cup)',
          'Aurium Mini League & Aurium International Cup',
        ],
      },
      {
        '@type': 'Person',
        '@id': `${site.url}/#founder`,
        name: 'Diwas Agasti',
        jobTitle: 'Founder & Sports Director',
        worksFor: {
          '@id': `${site.url}/#organization`,
        },
        url: `${site.url}/about`,
        nationality: 'Nepali',
      },
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        name: site.name,
        alternateName: [site.academyName, site.legalName],
        url: site.url,
        description: site.description,
        inLanguage: 'en',
        publisher: {
          '@id': `${site.url}/#organization`,
        },
      },
      ...hubEntities,
    ],
  };
}

export function getOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['SportsOrganization', 'SportsActivityLocation', 'EducationalOrganization'],
    '@id': `${site.url}/#organization`,
    name: site.name,
    alternateName: site.academyName,
    legalName: site.legalName,
    url: site.url,
    logo: {
      '@type': 'ImageObject',
      url: `${site.url}/images/logo-512.png`,
      width: 512,
      height: 512,
    },
    image: `${site.url}/images/hero-himalaya.jpg`,
    description: site.description,
    foundingDate: '2021',
    founder: {
      '@type': 'Person',
      name: 'Diwas Agasti',
      jobTitle: 'Founder & Sports Director',
      url: `${site.url}/about`,
    },
    address: HQ_ADDRESS,
    geo: HQ_GEO,
    telephone: site.phone,
    email: site.email,
    sameAs: SAME_AS_URLS,
    areaServed: AREA_SERVED,
  };
}

export function getWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    name: site.name,
    alternateName: [site.academyName, site.legalName],
    url: site.url,
    description: site.description,
    inLanguage: 'en',
    publisher: {
      '@id': `${site.url}/#organization`,
    },
  };
}

export function getWebPageSchema(params: {
  title: string;
  description: string;
  path: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
}) {
  const fullUrl = params.path === '/' ? site.url : `${site.url}${params.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': params.type || 'WebPage',
    '@id': `${fullUrl}#webpage`,
    url: fullUrl,
    name: params.title,
    description: params.description,
    inLanguage: 'en',
    isPartOf: {
      '@id': `${site.url}/#website`,
    },
    about: {
      '@id': `${site.url}/#organization`,
    },
  };
}

export function getLocalBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['SportsActivityLocation', 'EducationalOrganization'],
    '@id': `${site.url}/#location`,
    name: `${site.name} — ${site.academyName}`,
    legalName: site.legalName,
    image: `${site.url}/images/academy.jpg`,
    telephone: site.phone,
    email: site.email,
    url: site.url,
    sameAs: SAME_AS_URLS,
    parentOrganization: {
      '@id': `${site.url}/#organization`,
    },
    address: HQ_ADDRESS,
    geo: HQ_GEO,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '06:00',
        closes: '19:00',
      },
    ],
  };
}

export function getFAQSchema(faqs: FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}

export function getBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.path === '/' ? site.url : `${site.url}${item.path}`,
    })),
  };
}

export function getTrainingLocationSchema(loc: TrainingLocation) {
  return {
    '@context': 'https://schema.org',
    ...buildHubEntity(loc),
  };
}

export function getCourseSchema(params: {
  name: string;
  description: string;
  path: string;
  educationalLevel?: string;
  timeRequired?: string;
  courseMode?: string;
}) {
  const fullUrl = `${site.url}${params.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': `${fullUrl}#course`,
    name: params.name,
    description: params.description,
    url: fullUrl,
    inLanguage: 'en',
    educationalLevel: params.educationalLevel || 'Youth Sports & Grassroots Football',
    provider: {
      '@id': `${site.url}/#organization`,
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: params.courseMode || 'onsite',
      courseWorkload: params.timeRequired || 'PT90M',
      location: {
        '@type': 'Place',
        name: 'Aurium Sports Kathmandu Valley Training Hubs',
        address: HQ_ADDRESS,
      },
    },
  };
}

export function getArticleSchema(params: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  image: string;
  keywords?: string[];
}) {
  const fullUrl = `${site.url}${params.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${fullUrl}#article`,
    headline: params.headline,
    description: params.description,
    image: `${site.url}${params.image}`,
    url: fullUrl,
    datePublished: params.datePublished,
    dateModified: params.dateModified,
    inLanguage: 'en',
    author: {
      '@id': `${site.url}/#founder`,
    },
    publisher: {
      '@id': `${site.url}/#organization`,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${fullUrl}#webpage`,
    },
    ...(params.keywords?.length ? { keywords: params.keywords.join(', ') } : {}),
  };
}
