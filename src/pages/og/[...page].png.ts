// Share images: /og/home.png, /og/programs.png, /og/course/{slug}.png, ...
import type { APIRoute, GetStaticPaths } from 'astro';
import { TRACK_LABELS } from '../../lib/schemas.ts';
import { getPublishedCourses } from '../../lib/content.ts';
import { renderShareImage, type ShareImage } from '../../lib/share-image.ts';

const FOOTER = 'Institute of Professional Education, Liberia';

export const getStaticPaths = (async () => {
  const pages: { page: string; image: ShareImage }[] = [
    {
      page: 'home',
      image: {
        eyebrow: 'Paynesville, Liberia',
        title: 'Vocational and professional training in Liberia',
        footer: FOOTER,
      },
    },
    {
      page: 'programs',
      image: { eyebrow: 'Programs', title: 'Find your course, then ask us on WhatsApp', footer: FOOTER },
    },
    {
      page: 'beauty-salon',
      image: { eyebrow: 'Open to clients in Paynesville', title: 'IPEL Beauty Salon', footer: FOOTER },
    },
    { page: 'about', image: { eyebrow: 'About & Visit', title: 'Finding the campus', footer: FOOTER } },
  ];
  for (const course of await getPublishedCourses()) {
    pages.push({
      page: `course/${course.slug}`,
      image: { eyebrow: TRACK_LABELS[course.track], title: course.title, footer: FOOTER },
    });
  }
  return pages.map(({ page, image }) => ({ params: { page }, props: { image } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderShareImage(props.image as ShareImage);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
