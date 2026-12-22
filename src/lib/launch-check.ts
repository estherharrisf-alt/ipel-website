// What still has to be confirmed before the site can go live.
// Blockers stop a live build. Reminders never do.
import type { Content } from './schemas.ts';

export interface LaunchIssues {
  blockers: string[];
  reminders: string[];
}

/** Every photo file shown on at least one page of the built site. */
export function photosInUse(content: Content): Set<string> {
  const published = new Set(content.courses.filter((c) => c.published).map((c) => c.slug));
  const used = new Set<string>();
  for (const photo of content.photos) {
    const onPage = photo.usedOn.some(
      (place) =>
        place === 'home' ||
        place === 'salon' ||
        place === 'about' ||
        (place.startsWith('course:') && published.has(place.slice(7))),
    );
    if (onPage) used.add(photo.file);
  }
  for (const course of content.courses) {
    if (course.published && course.photo) used.add(course.photo);
  }
  if (content.site.entrancePhoto) used.add(content.site.entrancePhoto);
  return used;
}

export function collectIssues(content: Content): LaunchIssues {
  const { site } = content;
  const blockers: string[] = [];
  const reminders: string[] = [];

  if (!site.phoneConfirmed)
    blockers.push(
      `Phone numbers ${[site.phoneDisplay, ...site.otherPhones.map((p) => p.display)].join(', ')} are not confirmed (site.json: phoneConfirmed)`,
    );
  if (!site.address.confirmed) blockers.push('Campus address is not confirmed (site.json: address.confirmed)');
  if (!site.crest.confirmed) blockers.push(`Crest "${site.crest.file}" is not confirmed (site.json: crest.confirmed)`);
  if (!site.siteUrl) blockers.push('There is no web address (site.json: siteUrl)');

  for (const course of content.courses) {
    if (course.published && !course.confirmed) blockers.push(`Course not confirmed: ${course.title}`);
  }
  for (const service of content.salonServices) {
    if (service.available && !service.confirmed) blockers.push(`Salon service not confirmed: ${service.name}`);
  }
  const used = photosInUse(content);
  for (const photo of content.photos) {
    if (used.has(photo.file) && !photo.consent) blockers.push(`Photo used without consent: ${photo.file}`);
  }

  for (const course of content.courses) {
    if (!course.published) continue;
    const missing = [!course.summary && 'summary', course.topics.length === 0 && 'topics'].filter(Boolean);
    if (missing.length) reminders.push(`${course.title}: no ${missing.join(' or ')} yet`);
  }

  return { blockers, reminders };
}

/** Plain-text report, as printed by `npm run launch:check` and a failed live build. */
export function formatReport(issues: LaunchIssues, mode: string): string {
  const lines: string[] = [];
  lines.push(`IPEL launch check (mode: ${mode})`, '');
  if (issues.blockers.length) {
    lines.push(`Must be resolved before going live (${issues.blockers.length}):`);
    for (const b of issues.blockers) lines.push(`  - ${b}`);
  } else {
    lines.push('Nothing blocks going live.');
  }
  lines.push('');
  if (issues.reminders.length) {
    lines.push(`Reminders, not blocking (${issues.reminders.length}):`);
    for (const r of issues.reminders) lines.push(`  - ${r}`);
  } else {
    lines.push('No reminders.');
  }
  return lines.join('\n');
}
