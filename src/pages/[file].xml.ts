// sitemap.xml, built only in live mode (preview has no sitemap).
import type { APIRoute, GetStaticPaths } from 'astro';
import { getPublishedCourses, getSite } from '../lib/content.ts';

export const getStaticPaths = (async () => {
  const site = await getSite();
  return site.mode === 'live' && site.siteUrl ? [{ params: { file: 'sitemap' } }] : [];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async () => {
  const site = await getSite();
  const paths = [
    '/',
    '/programs',
    '/beauty-salon',
    '/about',
    ...(await getPublishedCourses()).map((c) => `/programs/${c.slug}`),
  ];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site.siteUrl!).href}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
