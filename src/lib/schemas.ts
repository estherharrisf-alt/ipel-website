// Zod schemas for the four files in content/. Shared by the Astro content
// collections, the launch gate that runs before every build, and
// `npm run launch:check`, so all three read the files the same way.
import { z } from 'zod';

export const TRACKS = ['vocational', 'professional'] as const;
export type Track = (typeof TRACKS)[number];

export const TRACK_LABELS: Record<Track, string> = {
  vocational: 'Vocational training',
  professional: 'Professional training',
};

// The seven subjects, in the order they appear on the site.
export const SUBJECTS = {
  vocational: ['Beauty & Cosmetology', 'Fashion & Textiles', 'Hospitality, Catering & Baking', 'Crafts & Decoration'],
  professional: ['Banking & Finance', 'Security & Crime Prevention', 'Hospitality & Management'],
} as const satisfies Record<Track, readonly string[]>;

const ALL_SUBJECTS = [...SUBJECTS.vocational, ...SUBJECTS.professional] as const;

const text = z.string().trim().min(1);
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the form YYYY-MM-DD, for example 2027-01-09')
  .refine((value) => {
    const [y, m, d] = value.split('-').map(Number) as [number, number, number];
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  }, 'This is not a real calendar date');

const phoneNumber = z
  .string()
  .regex(/^\+\d{8,15}$/, 'Write the number with + and the country code, no spaces, for example +231 then the number');

export const siteSchema = z.object({
  mode: z.enum(['preview', 'live']),
  name: text,
  fullName: text,
  phoneDisplay: text,
  phoneInternational: phoneNumber,
  otherPhones: z.array(z.object({ display: text, international: phoneNumber })).default([]),
  phoneConfirmed: z.boolean(),
  address: z.object({
    road: text,
    near: text,
    behind: text,
    city: text,
    confirmed: z.boolean(),
  }),
  mapUrl: z.url().nullable(),
  // What the map shows: an address or place, or "lat,lng" once the exact pin is known.
  mapQuery: text.nullable().default(null),
  entrancePhoto: text.nullable(),
  crest: z.object({ file: text, confirmed: z.boolean() }),
  siteUrl: z.url().nullable(),
});

export const courseSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens only'),
    title: text,
    track: z.enum(TRACKS),
    subject: z.enum(ALL_SUBJECTS),
    summary: text.nullable(),
    topics: z.array(text),
    startDate: isoDate.nullable(),
    duration: text.nullable(),
    venue: text.nullable(),
    photo: text.nullable(),
    published: z.boolean(),
    confirmed: z.boolean(),
    // For the team only. Accepted here, never shown on the site.
    note: z.string().nullable(),
  })
  .refine((c) => (SUBJECTS[c.track] as readonly string[]).includes(c.subject), {
    message: 'This subject belongs to the other track',
    path: ['subject'],
  });

export const salonServiceSchema = z.object({
  name: text,
  messageName: text,
  available: z.boolean(),
  confirmed: z.boolean(),
});

export const photoSchema = z.object({
  file: z.string().regex(/^[\w.-]+\.(jpe?g|png|webp)$/i, 'Give the file name only, for example 01_Makeup-Practice.jpg'),
  alt: text,
  // Short label shown under the photo in galleries: names what is shown, never the people.
  caption: text,
  focus: z.string().regex(/^\d{1,3}% \d{1,3}%$/, 'Write the crop focus like "50% 40%"'),
  usedOn: z.array(z.string().regex(/^(home|salon|about|spare|course:[a-z0-9-]+)$/)),
  consent: z.boolean(),
});

export type Site = z.infer<typeof siteSchema>;
export type Course = z.infer<typeof courseSchema>;
export type SalonService = z.infer<typeof salonServiceSchema>;
export type Photo = z.infer<typeof photoSchema>;

export interface Content {
  site: Site;
  courses: Course[];
  salonServices: SalonService[];
  photos: Photo[];
}
