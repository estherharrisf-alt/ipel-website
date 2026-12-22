// Live message previews for the salon and staff training forms. Every change
// rebuilds the message with buildMessage() and updates the bubble and the link.
import { buildMessage, cleanSize, whatsappUrl, type MessageRequest } from '../lib/messages.ts';
import { isUpcoming, localToday } from '../lib/dates.ts';

function showError(form: HTMLFormElement, name: string, input: HTMLInputElement | null, invalid: boolean) {
  const error = form.querySelector<HTMLElement>(`[data-error="${name}"]`);
  if (error) error.hidden = !invalid;
  if (input) input.setAttribute('aria-invalid', String(invalid));
}

function readRequest(form: HTMLFormElement, today: string): MessageRequest {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? '');

  if (form.dataset.form === 'salon') {
    const day = value('day');
    const dayInput = form.querySelector<HTMLInputElement>('input[name="day"]');
    showError(form, 'day', dayInput, day !== '' && !isUpcoming(day, today));
    return { kind: 'salon', service: value('service'), date: day, today };
  }

  const size = value('size').trim();
  const sizeInput = form.querySelector<HTMLInputElement>('input[name="size"]');
  showError(form, 'size', sizeInput, size !== '' && cleanSize(size) === '');
  return { kind: 'staff', topic: value('topic'), size, venue: value('venue') };
}

export function initForms(): void {
  for (const form of document.querySelectorAll<HTMLFormElement>('form[data-form]')) {
    const bubble = form.querySelector<HTMLElement>('[data-bubble]');
    const link = form.querySelector<HTMLAnchorElement>('[data-wa]');
    const phone = form.dataset.phone;
    if (!bubble || !link || !phone) continue;

    // Past days cannot be picked: the minimum is the visitor's own calendar day.
    const dayInput = form.querySelector<HTMLInputElement>('input[type="date"]');
    if (dayInput) dayInput.min = localToday();

    const update = () => {
      const message = buildMessage(readRequest(form, localToday()));
      if (bubble.textContent !== message) bubble.textContent = message;
      link.href = whatsappUrl(phone, message);
    };

    form.addEventListener('input', update);
    form.addEventListener('change', update);
    // Enter in a field opens the same WhatsApp message as the button.
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      update();
      link.click();
    });
    update();
  }
}
