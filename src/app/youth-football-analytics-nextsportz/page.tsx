import type { Metadata } from 'next';
import { LocalLandingPage } from '@/components/LocalLandingPage';
import { localLandingPages } from '@/data/local-landing';
import { site } from '@/data/site';

const config = localLandingPages['youth-football-analytics-nextsportz'];

export const metadata: Metadata = {
  title: { absolute: config.seoTitle },
  description: config.seoDescription,
  keywords: config.keywords,
  alternates: { canonical: config.route },
  openGraph: {
    title: config.seoTitle,
    description: config.seoDescription,
    url: `${site.url}${config.route}`,
    siteName: site.name,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: config.heroImage,
        width: 1200,
        height: 630,
        alt: config.heroImageAlt,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: config.seoTitle,
    description: config.seoDescription,
    images: [config.heroImage],
  },
};

export default function YouthFootballAnalyticsNextsportzPage() {
  return <LocalLandingPage config={config} />;
}
