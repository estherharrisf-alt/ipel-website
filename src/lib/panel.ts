// Wording of the line above the course details list. Used at build time and
// again in the browser when a start date passes.

/** ["start date", "length", "venue"] -> "start date, length, and venue" */
export function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('');
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items.at(-1)}`;
}

/** missing: the details admissions still has to give, in order. */
export function detailsLine(missing: string[]): string {
  if (missing.length === 3) return `Admissions will give you the ${joinList(missing)}.`;
  if (missing.length === 0) return 'Here are the details of the next class.';
  return `Here is what we know so far. Admissions will give you the ${joinList(missing)}.`;
}
