import { LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { MAX_FILE_MB } from '@shared/constants';
import { validateAnswers } from '@shared/formValidation';
import { formatDateTime } from '@/lib/format';
import { DynamicField } from './DynamicField';
import { TicketPicker } from './TicketPicker';

function ClosedNotice({ event }) {
  const { state, message } = event.availability;
  return (
    <div className="rounded-(--lp-radius) bg-(--lp-surface) p-6">
      <p className="text-lg font-bold">{message}</p>
      {state === 'not_open_yet' && (
        <p className="mt-1 text-(--lp-muted)">It opens on {formatDateTime(event.registrationOpensAt, event.timezone)}.</p>
      )}
    </div>
  );
}

function findErrors(fields, tickets, values, ticketId) {
  // File inputs hold a File object, but the shared rules only need to know that something was chosen.
  const answers = Object.fromEntries(fields.map(({ id, type }) => [id, type === 'file' ? values[id]?.name : values[id]]));
  const errors = validateAnswers(fields, answers);
  for (const { id, type } of fields) {
    if (type === 'file' && values[id]?.size > MAX_FILE_MB * 1024 * 1024) errors[id] = `Files must be ${MAX_FILE_MB} MB or smaller`;
  }
  if (!tickets.some((ticket) => ticket.id === ticketId && ticket.seatsLeft > 0)) errors.ticketId = 'Choose a ticket';
  return errors;
}

/** Files travel as separate parts; everything else is one JSON part. */
function toFormData(fields, values, ticketId) {
  const form = new FormData();
  const answers = {};
  const files = [];
  for (const { id, type } of fields) {
    if (!values[id]) continue;
    if (type === 'file') files.push([id, values[id]]);
    else answers[id] = values[id];
  }
  form.append('ticketId', ticketId);
  form.append('answers', JSON.stringify(answers));
  files.forEach(([id, file]) => form.append(id, file));
  return form;
}

export function RegistrationForm({ event, isPreview, onSubmit }) {
  const { formFields, availability } = event;
  const [values, setValues] = useState({});
  const [chosenTicket, setChosenTicket] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const formRef = useRef(null);

  if (!availability.isOpen && !isPreview) return <ClosedNotice event={event} />;

  // With a single ticket there is nothing to choose.
  const ticketId = availability.tickets.length === 1 ? availability.tickets[0].id : chosenTicket;

  const showErrors = (found) => {
    setErrors(found);
    const firstId = ['ticketId', ...formFields.map(({ id }) => id)].find((id) => found[id]);
    formRef.current?.querySelector(`[data-field="${firstId}"] :is(input:enabled, select, textarea)`)?.focus();
  };

  const clearError = (id) => setErrors((current) => ({ ...current, [id]: undefined }));

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    setMessage('');
    const found = findErrors(formFields, availability.tickets, values, ticketId);
    showErrors(found);
    if (Object.keys(found).length) return;
    if (isPreview) {
      setMessage('The form works. This is a preview, so nothing was sent.');
      return;
    }
    setIsSending(true);
    try {
      await onSubmit(toFormData(formFields, values, ticketId));
    } catch (error) {
      setMessage(error.message);
      setIsSending(false);
      showErrors(error.fields ?? {});
    }
  };

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="max-w-3xl space-y-7">
      <TicketPicker
        tickets={availability.tickets}
        value={ticketId}
        error={errors.ticketId}
        onChange={(id) => {
          setChosenTicket(id);
          clearError('ticketId');
        }}
      />
      <div className="grid gap-5 @2xl:grid-cols-2">
        {formFields.map((field) => (
          <DynamicField
            key={field.id}
            field={field}
            value={values[field.id]}
            error={errors[field.id]}
            onChange={(value) => {
              setValues((current) => ({ ...current, [field.id]: value }));
              clearError(field.id);
            }}
          />
        ))}
      </div>
      <div aria-live="polite">
        {message && <p className="rounded-(--lp-radius) border-2 border-(--lp-text) p-4 font-semibold">{message}</p>}
      </div>
      <button type="submit" disabled={isSending} className="lp-button w-full bg-(--lp-primary) text-(--lp-on-primary) @2xl:w-auto">
        {isSending && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
        {isSending ? 'Registering' : 'Complete registration'}
      </button>
      <p className="text-sm text-(--lp-muted)">
        Registration is free and closes on {formatDateTime(event.registrationClosesAt, event.timezone)}.
      </p>
    </form>
  );
}
