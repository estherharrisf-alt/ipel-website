// Calendar-date helpers. Dates are handled as plain "YYYY-MM-DD" strings,
// never as instants, so a date can't shift by a day between time zones.

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

const pad = (n: number) => String(n).padStart(2, '0');

/** Splits a "YYYY-MM-DD" string, or returns null if it is not a real date. */
export function parseIsoDate(value: string): { y: number; m: number; d: number } | null {
  const match = ISO.exec(value.trim());
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return { y, m, d };
}

/** The visitor's own calendar day, from their device clock. */
export function localToday(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** The calendar day in a given time zone, for example "Africa/Monrovia". */
export function todayInZone(timeZone: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** True when the date is today or later. A date that has passed is never shown. */
export function isUpcoming(value: string, today: string): boolean {
  return parseIsoDate(value) !== null && value >= today;
}

/** "2027-01-09" -> "Saturday 9 January" (or "Saturday 9 January 2027" with the year). */
export function formatDay(value: string, options: { withYear?: boolean } = {}): string {
  const parsed = parseIsoDate(value);
  if (!parsed) return '';
  const weekday = DAYS[new Date(Date.UTC(parsed.y, parsed.m - 1, parsed.d)).getUTCDay()];
  const text = `${weekday} ${parsed.d} ${MONTHS[parsed.m - 1]}`;
  return options.withYear ? `${text} ${parsed.y}` : text;
}
