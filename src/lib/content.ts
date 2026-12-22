// Typed access to the content collections for pages and components.
import { getCollection, getEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { SUBJECTS, TRACKS, type Course, type Photo, type Site, type Track } from './schemas.ts';
import { todayInZone } from './dates.ts';

/** Liberia's time zone, used for "today" at build time. */
export const BUILD_TODAY = todayInZone('Africa/Monrovia');

export async function getSite(): Promise<Site> {
  const entry = await getEntry('site', 'site');
  if (!entry) throw new Error('content/site.json is missing');
  return entry.data;
}

export const isPreview = (site: Site) => site.mode === 'preview';

export async function getPublishedCourses(): Promise<Course[]> {
  return (await getCollection('courses')).map((e) => e.data).filter((c) => c.published);
}

export async function getAvailableServices() {
  return (await getCollection('salonServices')).map((e) => e.data).filter((s) => s.available);
}

/** "Hospitality, Catering & Baking" -> "hospitality-catering-and-baking" */
export function subjectId(subject: string): string {
  return subject
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface SubjectGroup {
  subject: string;
  id: string;
  courses: Course[];
}

export interface TrackGroup {
  track: Track;
  subjects: SubjectGroup[];
}

/** Published courses grouped by track, then subject, in the site's order. */
export function groupCourses(courses: Course[]): TrackGroup[] {
  return TRACKS.map((track) => ({
    track,
    subjects: SUBJECTS[track]
      .map((subject) => ({
        subject,
        id: subjectId(subject),
        courses: courses.filter((c) => c.track === track && c.subject === subject),
      }))
      .filter((group) => group.courses.length > 0),
  }));
}

// Photos: metadata from content/photos.json, image files from src/assets/photos.
const imageFiles = import.meta.glob<{ default: ImageMetadata }>('/src/assets/photos/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

export interface PhotoAsset extends Photo {
  src: ImageMetadata;
}

export async function getPhoto(file: string): Promise<PhotoAsset> {
  const entry = await getEntry('photos', file);
  const image = imageFiles[`/src/assets/photos/${file}`];
  if (!entry || !image) throw new Error(`Photo "${file}" is missing from content/photos.json or src/assets/photos/`);
  return { ...entry.data, src: image.default };
}

/** Photos listed in photos.json for a page ("home", "salon", "about"), in file order. */
export async function getPhotosFor(place: string): Promise<PhotoAsset[]> {
  const entries = (await getCollection('photos')).filter((e) => e.data.usedOn.includes(place));
  return Promise.all(entries.map((e) => getPhoto(e.data.file)));
}

const brandCrest = import.meta.glob<{ default: ImageMetadata }>('/src/assets/brand/*.{png,jpg,svg,webp}', {
  eager: true,
});

export async function getCrest(site: Site): Promise<ImageMetadata> {
  const image = brandCrest[`/src/assets/brand/${site.crest.file}`];
  if (!image) throw new Error(`Crest "${site.crest.file}" is missing from src/assets/brand/`);
  return image.default;
}
