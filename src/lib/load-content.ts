// Reads and checks the four files in content/ straight from disk. Used by the
// launch gate (before every build) and by `npm run launch:check`.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { z } from 'zod';
import { courseSchema, photoSchema, salonServiceSchema, siteSchema, type Content } from './schemas.ts';

export interface LoadResult {
  content: Content | null;
  errors: string[];
}

function readJson(root: string, file: string, errors: string[]): unknown {
  const path = join(root, 'content', file);
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    errors.push(`content/${file}: ${(error as Error).message}`);
    return undefined;
  }
}

function describe(file: string, label: (i: number) => string, issues: z.core.$ZodIssue[]) {
  return issues.map((issue) => {
    const [index, ...rest] = issue.path;
    const where =
      typeof index === 'number'
        ? `${label(index)}${rest.length ? `, ${rest.join('.')}` : ''}`
        : issue.path.join('.') || 'file';
    return `content/${file}: ${where}: ${issue.message}`;
  });
}

export function loadContent(root: string = process.cwd()): LoadResult {
  const errors: string[] = [];

  const rawSite = readJson(root, 'site.json', errors);
  const rawCourses = readJson(root, 'courses.json', errors);
  const rawServices = readJson(root, 'salon-services.json', errors);
  const rawPhotos = readJson(root, 'photos.json', errors);
  if (errors.length) return { content: null, errors };

  const courseList = Array.isArray(rawCourses) ? rawCourses : [];
  const courseLabel = (i: number) => {
    const slug = (courseList[i] as { slug?: unknown } | undefined)?.slug;
    return `course ${i + 1}${typeof slug === 'string' ? ` (${slug})` : ''}`;
  };

  const site = siteSchema.safeParse(rawSite);
  const courses = courseSchema.array().safeParse(rawCourses);
  const services = salonServiceSchema.array().safeParse(rawServices);
  const photos = photoSchema.array().safeParse(rawPhotos);

  if (!site.success) errors.push(...describe('site.json', () => '', site.error.issues));
  if (!courses.success) errors.push(...describe('courses.json', courseLabel, courses.error.issues));
  if (!services.success)
    errors.push(...describe('salon-services.json', (i) => `service ${i + 1}`, services.error.issues));
  if (!photos.success) errors.push(...describe('photos.json', (i) => `photo ${i + 1}`, photos.error.issues));
  if (!site.success || !courses.success || !services.success || !photos.success) {
    return { content: null, errors };
  }

  // Checks that need more than one entry or file.
  const seen = new Set<string>();
  for (const course of courses.data) {
    if (seen.has(course.slug)) errors.push(`content/courses.json: the slug "${course.slug}" is used twice`);
    seen.add(course.slug);
  }
  const photoFiles = new Set(photos.data.map((p) => p.file));
  for (const photo of photos.data) {
    if (!existsSync(join(root, 'src/assets/photos', photo.file))) {
      errors.push(`content/photos.json: ${photo.file} is not in src/assets/photos/`);
    }
  }
  for (const course of courses.data) {
    if (course.photo && !photoFiles.has(course.photo)) {
      errors.push(
        `content/courses.json: ${course.slug} uses the photo "${course.photo}", which is not listed in content/photos.json`,
      );
    }
  }
  if (site.data.entrancePhoto && !photoFiles.has(site.data.entrancePhoto)) {
    errors.push(`content/site.json: entrancePhoto "${site.data.entrancePhoto}" is not listed in content/photos.json`);
  }
  if (!existsSync(join(root, 'src/assets/brand', site.data.crest.file))) {
    errors.push(`content/site.json: the crest "${site.data.crest.file}" is not in src/assets/brand/`);
  }

  return {
    content: errors.length
      ? null
      : { site: site.data, courses: courses.data, salonServices: services.data, photos: photos.data },
    errors,
  };
}
