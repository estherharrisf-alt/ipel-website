import { describe, expect, it } from 'vitest';
import { buildMessage, cleanSize, cleanText, telUrl, whatsappUrl } from '../../src/lib/messages.ts';

const TODAY = '2026-12-22';

describe('course message', () => {
  it('names the exact course title', () => {
    expect(buildMessage({ kind: 'course', course: 'Tailoring & Fashion Design' })).toBe(
      "Hello IPEL, I'm interested in Tailoring & Fashion Design. When does the next class begin, where will it meet, and how can I register?",
    );
  });

  it('encodes the ampersand so the link does not break', () => {
    const url = whatsappUrl('+231776417845', buildMessage({ kind: 'course', course: 'Tie-Dye & Batik' }));
    expect(url).toContain('Tie-Dye%20%26%20Batik');
    expect(url).not.toContain('&B');
    const text = new URL(url).searchParams.get('text');
    expect(text).toContain('Tie-Dye & Batik');
  });

  it('keeps apostrophes readable and intact', () => {
    const url = whatsappUrl('+231776417845', buildMessage({ kind: 'course', course: 'Makeup' }));
    expect(new URL(url).searchParams.get('text')).toContain("I'm interested in Makeup");
  });
});

describe('salon message', () => {
  it('includes the service and a formatted date', () => {
    expect(buildMessage({ kind: 'salon', service: 'braiding', date: '2027-01-09', today: TODAY })).toBe(
      "Hello IPEL Salon, I'd like to request an appointment for braiding. My preferred date is Saturday 9 January. What times are available?",
    );
  });

  it('drops "for {service}" for Something else (empty service)', () => {
    expect(buildMessage({ kind: 'salon', service: '', date: '', today: TODAY })).toBe(
      "Hello IPEL Salon, I'd like to request an appointment. What times are available?",
    );
  });

  it('drops the date phrase when no date is chosen', () => {
    expect(buildMessage({ kind: 'salon', service: 'nails', date: null, today: TODAY })).toBe(
      "Hello IPEL Salon, I'd like to request an appointment for nails. What times are available?",
    );
  });

  it('ignores a date in the past but keeps today', () => {
    expect(buildMessage({ kind: 'salon', service: 'makeup', date: '2026-12-21', today: TODAY })).not.toContain(
      'preferred date',
    );
    expect(buildMessage({ kind: 'salon', service: 'makeup', date: '2026-12-22', today: TODAY })).toContain(
      'My preferred date is Tuesday 22 December.',
    );
  });

  it('ignores a date that is not real', () => {
    expect(buildMessage({ kind: 'salon', service: 'makeup', date: '2027-02-30', today: TODAY })).not.toContain(
      'preferred date',
    );
  });

  it('keeps "&" in the service name and encodes it in the link', () => {
    const message = buildMessage({ kind: 'salon', service: 'hair styling & installation', today: TODAY });
    expect(message).toContain('for hair styling & installation.');
    expect(whatsappUrl('+231776417845', message)).toContain('hair%20styling%20%26%20installation');
  });
});

describe('staff training message', () => {
  it('starts with the basic message when every field is empty', () => {
    expect(buildMessage({ kind: 'staff' })).toBe('Hello IPEL, our organization is interested in staff training.');
    expect(buildMessage({ kind: 'staff', topic: '   ', size: '', venue: '' })).toBe(
      'Hello IPEL, our organization is interested in staff training.',
    );
  });

  it('adds each filled field as its own phrase', () => {
    expect(buildMessage({ kind: 'staff', topic: 'Customer service', size: '12', venue: 'Our office in Sinkor' })).toBe(
      'Hello IPEL, our organization is interested in staff training. Topic: Customer service. Number of staff: 12. Preferred venue: Our office in Sinkor.',
    );
  });

  it('removes the whole phrase of an empty field', () => {
    expect(buildMessage({ kind: 'staff', topic: '', size: '20', venue: '' })).toBe(
      'Hello IPEL, our organization is interested in staff training. Number of staff: 20.',
    );
  });

  it('trims extra spaces and avoids double full stops', () => {
    expect(buildMessage({ kind: 'staff', topic: '  Fraud   awareness.  ', venue: "St. Peter's Hall." })).toBe(
      "Hello IPEL, our organization is interested in staff training. Topic: Fraud awareness. Preferred venue: St. Peter's Hall.",
    );
  });

  it('caps typed fields at a sensible length', () => {
    const long = 'a'.repeat(200);
    const message = buildMessage({ kind: 'staff', topic: long });
    expect(message).toContain(`Topic: ${'a'.repeat(80)}.`);
    expect(message).not.toContain('a'.repeat(81));
  });
});

describe('field cleaners', () => {
  it('accepts whole numbers from 1 to 9999 only', () => {
    expect(cleanSize('12')).toBe('12');
    expect(cleanSize(' 007 ')).toBe('7');
    expect(cleanSize('0')).toBe('');
    expect(cleanSize('12.5')).toBe('');
    expect(cleanSize('ten')).toBe('');
    expect(cleanSize('10000')).toBe('');
    expect(cleanSize(null)).toBe('');
  });

  it('collapses whitespace', () => {
    expect(cleanText('  a \n  b  ', 80)).toBe('a b');
  });
});

describe('general message and links', () => {
  it('uses the spec wording', () => {
    expect(buildMessage({ kind: 'general' })).toBe('Hello IPEL, I have a question about your institute.');
  });

  it('builds wa.me and tel: links from the international number', () => {
    expect(whatsappUrl('+231776417845', 'Hi')).toBe('https://wa.me/231776417845?text=Hi');
    expect(telUrl('+231776417845')).toBe('tel:+231776417845');
  });
});
