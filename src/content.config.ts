// The four content files, loaded as Astro content collections and validated
// with the same zod schemas the launch gate uses.
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { courseSchema, photoSchema, salonServiceSchema, siteSchema } from './lib/schemas.ts';

type Row = Record<string, unknown>;
const list = (text: string) => JSON.parse(text) as Row[];

export const collections = {
  site: defineCollection({
    loader: file('content/site.json', { parser: (text) => [{ id: 'site', ...(JSON.parse(text) as Row) }] }),
    schema: siteSchema,
  }),
  courses: defineCollection({
    loader: file('content/courses.json', { parser: (text) => list(text).map((c) => ({ id: c.slug, ...c })) }),
    schema: courseSchema,
  }),
  salonServices: defineCollection({
    loader: file('content/salon-services.json', {
      parser: (text) => list(text).map((s, i) => ({ id: `service-${i + 1}`, ...s })),
    }),
    schema: salonServiceSchema,
  }),
  photos: defineCollection({
    loader: file('content/photos.json', { parser: (text) => list(text).map((p) => ({ id: p.file, ...p })) }),
    schema: photoSchema,
  }),
};
