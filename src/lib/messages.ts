// Every WhatsApp message on the site is written here, by buildMessage().
// The wording follows section 5 of the MVP spec. Used at build time for the
// default links and in the browser for the live previews.
import { formatDay, isUpcoming } from './dates.ts';

export type MessageRequest =
  | { kind: 'course'; course: string }
  | { kind: 'salon'; service?: string | null; date?: string | null; today: string }
  | { kind: 'staff'; topic?: string | null; size?: string | number | null; venue?: string | null }
  | { kind: 'general' };

/** Longest text a visitor can type into a field. */
export const LIMITS = { topic: 80, venue: 80, size: 4 } as const;

/** Trims, collapses spaces, caps the length and drops trailing punctuation. */
export function cleanText(value: string | null | undefined, max: number): string {
  return (value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim()
    .replace(/[\s.,;:!?]+$/, '');
}

/** A whole number of staff between 1 and 9999, or "" if not usable. */
export function cleanSize(value: string | number | null | undefined): string {
  const digits = String(value ?? '').trim();
  if (!/^\d{1,4}$/.test(digits)) return '';
  const n = Number(digits);
  return n >= 1 ? String(n) : '';
}

export function buildMessage(request: MessageRequest): string {
  switch (request.kind) {
    case 'course':
      return `Hello IPEL, I'm interested in ${cleanText(request.course, 200)}. When does the next class begin, where will it meet, and how can I register?`;

    case 'salon': {
      const service = cleanText(request.service, 60);
      const date = request.date && isUpcoming(request.date, request.today) ? request.date : '';
      let message = "Hello IPEL Salon, I'd like to request an appointment";
      if (service) message += ` for ${service}`;
      message += '.';
      if (date) message += ` My preferred date is ${formatDay(date)}.`;
      return `${message} What times are available?`;
    }

    case 'staff': {
      const topic = cleanText(request.topic, LIMITS.topic);
      const size = cleanSize(request.size);
      const venue = cleanText(request.venue, LIMITS.venue);
      let message = 'Hello IPEL, our organization is interested in staff training.';
      if (topic) message += ` Topic: ${topic}.`;
      if (size) message += ` Number of staff: ${size}.`;
      if (venue) message += ` Preferred venue: ${venue}.`;
      return message;
    }

    case 'general':
      return 'Hello IPEL, I have a question about your institute.';
  }
}

/** Click-to-chat link. The phone number comes from content/site.json. */
export function whatsappUrl(phoneInternational: string, message: string): string {
  return `https://wa.me/${phoneInternational.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}

export function telUrl(phoneInternational: string): string {
  return `tel:${phoneInternational}`;
}
