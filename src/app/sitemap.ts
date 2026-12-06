import { MetadataRoute } from 'next';
import { services } from '@/data/services';
import { trainingLocations } from '@/data/schedule';
import { playerProgrammes } from '@/data/programmes';
import { auriumArenaData } from '@/data/aurium-arena';
import { localLandingList } from '@/data/local-landing';
import { parentGuides } from '@/data/guides';
import { isLiveAt, readCmsStore } from '@/lib/cms/cms-repo';
import { site } from '@/data/site';

// Verified modification dates (YYYY-MM-DD) & priorities for public routes.
const STATIC_ROUTES: {
  path: string;
  lastModified: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
}[] = [
  { path: '/', lastModified: '2026-12-06', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/programs', lastModified: '2026-12-06', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/schedule', lastModified: '2026-12-06', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/guides', lastModified: '2026-12-06', priority: 0.85, changeFrequency: 'weekly' },
  { path: '/tournaments', lastModified: '2026-12-06', priority: 0.85, changeFrequency: 'weekly' },
  { path: '/camps', lastModified: '2026-12-06', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/aurium-arena', lastModified: '2026-11-26', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/mental-health', lastModified: '2026-11-21', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/about', lastModified: '2026-11-25', priority: 0.75, changeFrequency: 'monthly' },
  { path: '/contact', lastModified: '2026-12-06', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/safeguarding', lastModified: '2026-11-09', priority: 0.7, changeFrequency: 'yearly' },
  { path: '/partners', lastModified: '2026-11-09', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/announcements', lastModified: '2026-12-06', priority: 0.75, changeFrequency: 'weekly' },
  { path: '/become-a-trainer', lastModified: '2026-11-09', priority: 0.65, changeFrequency: 'monthly' },
  { path: '/privacy', lastModified: '2026-12-06', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', lastModified: '2026-12-06', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/data-deletion', lastModified: '2026-12-06', priority: 0.3, changeFrequency: 'yearly' },
];

const SERVICE_LAST_MODIFIED = '2026-11-26';
const LOCATION_LAST_MODIFIED = '2026-12-06';
const PROGRAMME_LAST_MODIFIED = '2026-12-06';
const LOCAL_LANDING_LAST_MODIFIED = '2026-12-06';
const ARENA_GUIDE_LAST_MODIFIED = '2026-11-26';
const TITANS_LAST_MODIFIED = '2026-11-25';

const AIC_TITANS_ROUTES = [
  '/aic-titans-cup',
  '/aic-titans-cup/about',
  '/aic-titans-cup/competitions',
  '/aic-titans-cup/competitions/type-a',
  '/aic-titans-cup/competitions/type-b',
  '/aic-titans-cup/competitions/type-c',
  '/aic-titans-cup/competitions/type-d',
  '/aic-titans-cup/competitions/clash-of-the-titans',
  '/aic-titans-cup/road-to-the-clash',
  '/aic-titans-cup/experience',
  '/aic-titans-cup/csr',
  '/aic-titans-cup/sponsors',
  '/aic-titans-cup/news',
  '/aic-titans-cup/register',
  '/aic-titans-cup/contact',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = site.url; // https://www.auriumsports.com

  const staticRoutes: MetadataRoute.Sitemap = STATIC_ROUTES.map((item) => ({
    url: item.path === '/' ? baseUrl : `${baseUrl}${item.path}`,
    lastModified: item.lastModified,
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));

  const localSeoRoutes: MetadataRoute.Sitemap = localLandingList.map((page) => ({
    url: `${baseUrl}${page.route}`,
    lastModified: LOCAL_LANDING_LAST_MODIFIED,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const guideRoutes: MetadataRoute.Sitemap = parentGuides.map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}`,
    lastModified: guide.dateModified,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const programmeRoutes: MetadataRoute.Sitemap = playerProgrammes.map(
    (prog) => ({
      url: `${baseUrl}/programs/${prog.id}`,
      lastModified: PROGRAMME_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.85,
    })
  );

  const serviceRoutes: MetadataRoute.Sitemap = services.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: SERVICE_LAST_MODIFIED,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const locationRoutes: MetadataRoute.Sitemap = trainingLocations.map(
    (loc) => ({
      url: `${baseUrl}/locations/${loc.slug}`,
      lastModified: LOCATION_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.85,
    })
  );

  const arenaGuideRoutes: MetadataRoute.Sitemap =
    auriumArenaData.supportingGuides.map((guide) => ({
      url: `${baseUrl}/aurium-arena/${guide.slug}`,
      lastModified: ARENA_GUIDE_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  const titansRoutes: MetadataRoute.Sitemap = AIC_TITANS_ROUTES.map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: TITANS_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: route === '/aic-titans-cup' ? 0.8 : 0.65,
    })
  );

  let noticeRoutes: MetadataRoute.Sitemap = [];
  try {
    const store = readCmsStore();
    noticeRoutes = store.notices
      .filter((n) => isLiveAt(n.status, n.publishAt, n.expireAt))
      .map((n) => ({
        url: `${baseUrl}/announcements/${n.slug}`,
        lastModified: (n.updatedAt || n.createdAt || '2026-12-06').slice(0, 10),
        changeFrequency: 'weekly',
        priority: 0.7,
      }));
  } catch {
    noticeRoutes = [];
  }

  return [
    ...staticRoutes,
    ...localSeoRoutes,
    ...guideRoutes,
    ...programmeRoutes,
    ...serviceRoutes,
    ...locationRoutes,
    ...arenaGuideRoutes,
    ...titansRoutes,
    ...noticeRoutes,
  ];
}
