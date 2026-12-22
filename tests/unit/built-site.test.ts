// Checks on the built site in dist/. Run `npm run build` first.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIST = 'dist';
const built = existsSync(DIST);

function files(dir: string, test: (f: string) => boolean): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path, test) : test(path) ? [path] : [];
  });
}

describe.skipIf(!built)('built site', () => {
  const textFiles = built ? files(DIST, (f) => /\.(html|js|css|xml|txt|json)$/.test(f)) : [];
  const allText = textFiles.map((f) => readFileSync(f, 'utf8')).join('\n');

  it('contains no team note from courses.json', () => {
    const courses = JSON.parse(readFileSync('content/courses.json', 'utf8')) as { note: string | null }[];
    const notes = courses.map((c) => c.note).filter((n): n is string => Boolean(n));
    expect(notes.length).toBeGreaterThan(0);
    for (const note of notes) expect(allText).not.toContain(note);
  });

  it('builds 38 pages: Home, Programs, Beauty Salon, About, 33 courses and the not-found page', () => {
    expect(files(DIST, (f) => f.endsWith('.html'))).toHaveLength(38);
  });
});

describe('phone number', () => {
  it('every number is typed only in content/site.json, nowhere else in the source', () => {
    const source = files('src', () => true).concat(
      files('scripts', () => true),
      files('integrations', () => true),
    );
    const site = JSON.parse(readFileSync('content/site.json', 'utf8')) as {
      phoneInternational: string;
      otherPhones: { international: string }[];
    };
    const numbers = [site.phoneInternational, ...site.otherPhones.map((p) => p.international)];
    expect(numbers).toHaveLength(4);
    for (const n of numbers) {
      const local = n.replace('+231', '');
      const pattern = new RegExp(local.split('').join('\\s?'));
      const offenders = source.filter((f) => pattern.test(readFileSync(f, 'utf8')));
      expect(offenders, n).toEqual([]);
    }
  });
});
