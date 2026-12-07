import type { MetadataRoute } from 'next';
import { config } from '@/lib/config';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  // Indexers must be able to read the HTML noindex directive. No sitemap is advertised on these builds.
  if (config.noindex) return { rules: { userAgent: '*', allow: '/', disallow: ['/api/'] } };
  return { rules: { userAgent: '*', allow: '/', disallow: ['/api/'] }, sitemap: `${config.siteUrl}/sitemap.xml` };
}
