import { describe, expect, it } from 'vitest';
import { formatDay, isUpcoming, localToday, parseIsoDate, todayInZone } from '../../src/lib/dates.ts';
import { detailsLine, joinList } from '../../src/lib/panel.ts';

describe('start-date rule', () => {
  it('shows today and later, never a date that has passed', () => {
    expect(isUpcoming('2026-12-22', '2026-12-22')).toBe(true);
    expect(isUpcoming('2027-01-09', '2026-12-22')).toBe(true);
    expect(isUpcoming('2026-12-21', '2026-12-22')).toBe(false);
    expect(isUpcoming('2026-06-01', '2026-12-22')).toBe(false); // the flyer dates
  });

  it('rejects dates that are not real', () => {
    expect(isUpcoming('2027-02-30', '2026-12-22')).toBe(false);
    expect(parseIsoDate('2027-13-01')).toBeNull();
    expect(parseIsoDate('9 January')).toBeNull();
  });
});

describe('formatting', () => {
  it('reads like "Saturday 9 January"', () => {
    expect(formatDay('2027-01-09')).toBe('Saturday 9 January');
    expect(formatDay('2027-01-09', { withYear: true })).toBe('Saturday 9 January 2027');
    expect(formatDay('2028-02-29')).toBe('Tuesday 29 February');
  });
});

describe("the visitor's own calendar day", () => {
  it('uses local time, not UTC, so late evening does not jump a day', () => {
    // 23:30 local on 31 December: still 31 December for the visitor.
    const lateEvening = new Date(2026, 11, 31, 23, 30);
    expect(localToday(lateEvening)).toBe('2026-12-31');
    const earlyMorning = new Date(2027, 0, 1, 0, 15);
    expect(localToday(earlyMorning)).toBe('2027-01-01');
  });

  it('reads the day in a given time zone', () => {
    const instant = new Date('2026-12-31T23:30:00Z');
    expect(todayInZone('Africa/Monrovia', instant)).toBe('2026-12-31');
    expect(todayInZone('Africa/Lagos', instant)).toBe('2027-01-01');
  });
});

describe('course details line', () => {
  it('joins with commas and "and"', () => {
    expect(joinList(['start date', 'length', 'venue'])).toBe('start date, length, and venue');
    expect(joinList(['length', 'venue'])).toBe('length and venue');
  });

  it('keeps the mockup wording when nothing is known', () => {
    expect(detailsLine(['start date', 'length', 'venue'])).toBe(
      'Admissions will give you the start date, length, and venue.',
    );
  });

  it('rewords when some or all details are filled', () => {
    expect(detailsLine(['venue'])).toBe('Here is what we know so far. Admissions will give you the venue.');
    expect(detailsLine([])).toBe('Here are the details of the next class.');
  });
});
