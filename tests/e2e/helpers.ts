import { readFileSync } from 'node:fs';

export const site = JSON.parse(readFileSync('content/site.json', 'utf8')) as {
  phoneInternational: string;
  phoneDisplay: string;
};
export const courses = (
  JSON.parse(readFileSync('content/courses.json', 'utf8')) as {
    slug: string;
    title: string;
    published: boolean;
    note: string | null;
  }[]
).filter((c) => c.published);

export const NUMBER = site.phoneInternational.replace(/\D/g, '');

/** The text a wa.me link will put in the chat. */
export function waText(href: string | null): string | null {
  if (!href) return null;
  const url = new URL(href);
  if (url.hostname !== 'wa.me' || url.pathname !== `/${NUMBER}`) return null;
  return url.searchParams.get('text');
}

export const PAGES = [
  '/',
  '/programs',
  '/programs/tailoring-and-fashion-design',
  '/programs/foundations-of-banking-operations',
  '/programs/consumer-loans-development-and-bad-loans-recovery-processes',
  '/beauty-salon',
  '/about',
  '/no-such-page',
];
