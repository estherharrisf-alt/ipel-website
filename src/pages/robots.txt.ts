// Crawling is allowed in both modes: in preview, crawlers must be able to read
// the noindex tag on each page. The sitemap exists only in live mode.
import type { APIRoute } from 'astro';
import { getSite } from '../lib/content.ts';

export const GET: APIRoute = async () => {
  const site = await getSite();
  const lines = ['User-agent: *', 'Allow: /'];
  if (site.mode === 'live' && site.siteUrl) lines.push('', `Sitemap: ${new URL('/sitemap.xml', site.siteUrl).href}`);
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
