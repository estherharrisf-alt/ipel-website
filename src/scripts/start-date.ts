// A static page can sit unchanged for weeks. Hide a course start date once the
// visitor's own calendar day has passed it, and reword the line above.
import { isUpcoming, localToday } from '../lib/dates.ts';
import { detailsLine } from '../lib/panel.ts';

export function initStartDates(today: string = localToday()): void {
  for (const panel of document.querySelectorAll<HTMLElement>('[data-enquiry]')) {
    const row = panel.querySelector<HTMLElement>('[data-start-date]');
    const date = row?.dataset.startDate;
    if (!row || !date || isUpcoming(date, today)) continue;

    const list = row.parentElement;
    row.remove();
    if (list && list.children.length === 0) list.remove();

    const line = panel.querySelector<HTMLElement>('[data-details-line]');
    if (line) {
      const missing = ['start date', ...(line.dataset.missing ?? '').split('|').filter(Boolean)];
      const order = ['start date', 'length', 'venue'];
      line.textContent = detailsLine(order.filter((item) => missing.includes(item)));
    }
  }
}
