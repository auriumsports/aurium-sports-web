import type { MetadataRoute } from 'next';
import { site } from '@/data/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/aic-titans-cup/admin', '/api/'],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
