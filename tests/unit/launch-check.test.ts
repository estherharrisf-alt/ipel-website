import { describe, expect, it } from 'vitest';
import { collectIssues, photosInUse } from '../../src/lib/launch-check.ts';
import { loadContent } from '../../src/lib/load-content.ts';
import type { Content } from '../../src/lib/schemas.ts';

function confirmedContent(): Content {
  const { content } = loadContent();
  if (!content) throw new Error('content/ does not load');
  const copy = structuredClone(content);
  copy.site.phoneConfirmed = true;
  copy.site.address.confirmed = true;
  copy.site.crest.confirmed = true;
  copy.site.siteUrl = 'https://example.org';
  copy.courses.forEach((c) => (c.confirmed = true));
  copy.salonServices.forEach((s) => (s.confirmed = true));
  copy.photos.forEach((p) => (p.consent = true));
  return copy;
}

describe('launch check', () => {
  it('lists everything unconfirmed in the real content', () => {
    const { content } = loadContent();
    const { blockers, reminders } = collectIssues(content!);
    expect(blockers).toContain(
      'Phone numbers 0776 417 845, 0886 124 415, 0777 686 032, 0880 614 345 are not confirmed (site.json: phoneConfirmed)',
    );
    expect(blockers).toContain('There is no web address (site.json: siteUrl)');
    expect(blockers.filter((b) => b.startsWith('Course not confirmed'))).toHaveLength(33);
    expect(blockers.filter((b) => b.startsWith('Salon service not confirmed'))).toHaveLength(4);
    expect(reminders).toHaveLength(33);
  });

  it('has nothing blocking once everything is confirmed', () => {
    expect(collectIssues(confirmedContent()).blockers).toEqual([]);
  });

  it('blocks a photo without consent only if a page shows it', () => {
    const content = confirmedContent();
    const spare = content.photos.find((p) => p.file === '02_Tie-Dye-Polo.jpg')!;
    spare.usedOn = ['spare'];
    spare.consent = false;
    expect(photosInUse(content).has(spare.file)).toBe(false);
    expect(collectIssues(content).blockers).toEqual([]);

    const used = content.photos.find((p) => p.file === '05_Tailoring-Class.jpg')!;
    used.consent = false;
    expect(collectIssues(content).blockers).toEqual(['Photo used without consent: 05_Tailoring-Class.jpg']);
  });

  it('ignores unpublished courses and unavailable services', () => {
    const content = confirmedContent();
    content.courses[0]!.published = false;
    content.courses[0]!.confirmed = false;
    content.salonServices[0]!.available = false;
    content.salonServices[0]!.confirmed = false;
    expect(collectIssues(content).blockers).toEqual([]);
  });

  it('treats missing summaries and topics as reminders, not blockers', () => {
    const content = confirmedContent();
    const { blockers, reminders } = collectIssues(content);
    expect(blockers).toEqual([]);
    expect(reminders[0]).toBe('Makeup and Hair Styling & Installation: no summary or topics yet');
  });
});
