import { CircleCheck, Eye } from 'lucide-react';
import { Link, useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { PublicLink } from '@/components/event/PublicLink';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';
import { useSaveEvent } from '@/hooks/useEvent';
import { formatDateTime, formatLongDate, formatTimeRange, plural } from '@/lib/format';

const summarize = (event) => [
  ['details', 'Details', `${formatLongDate(event.startsAt, event.timezone)}, ${formatTimeRange(event)}, ${event.mode === 'online' ? 'online' : event.venue}`],
  ['page', 'Event page', plural(event.landingPage.sections.length, 'section')],
  ['form', 'Form', `${plural(event.formFields.length, 'field')}, ${event.formFields.filter((field) => field.required).length} mandatory`],
  [
    'tickets',
    'Tickets',
    `${event.availability.tickets.map((ticket) => `${ticket.name} (${ticket.quantity})`).join(', ')}. Open ${formatDateTime(event.registrationOpensAt)} to ${formatDateTime(event.registrationClosesAt)}.`,
  ],
];

export function PublishStep() {
  const { event } = useOutletContext();
  const saveEvent = useSaveEvent(event.id);
  const isDraft = event.status === 'draft';

  const publish = () =>
    saveEvent.mutate({ method: 'post', path: 'status', body: { action: 'publish' } }, { onSuccess: () => toast.success('Published') });

  return (
    <div className="max-w-3xl space-y-5 pb-12">
      {event.takenDownAt && <Alert>The platform took this event down: {event.takedownReason}</Alert>}
      {event.status === 'cancelled' && <Alert>This event is cancelled.</Alert>}

      <section className="card p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold">{isDraft ? 'Check everything, then publish' : 'Your event page'}</h2>
        <dl className="mt-4 divide-y divide-line">
          {summarize(event).map(([path, title, text]) => (
            <div key={path} className="flex items-start gap-4 py-3.5">
              <dt className="w-24 shrink-0 font-semibold">{title}</dt>
              <dd className="min-w-0 flex-1 wrap-break-word text-muted">{text}</dd>
              <Link to={`../${path}`} relative="path" className="text-sm font-semibold text-brand underline">Edit<span className="sr-only"> {title}</span></Link>
            </div>
          ))}
        </dl>
        {isDraft && (
          <div className="mt-5 space-y-4">
            {saveEvent.error && <Alert>{saveEvent.error.message}</Alert>}
            <div className="flex flex-wrap gap-2">
              <Button size="lg" loading={saveEvent.isPending} disabled={Boolean(event.takenDownAt)} onClick={publish}>Publish event</Button>
              <Button size="lg" variant="secondary" icon={Eye} to={`/events/${event.id}/preview`} target="_blank">Preview the page</Button>
            </div>
          </div>
        )}
      </section>

      <section className="card p-5 sm:p-6">
        {event.status === 'published' && !event.takenDownAt && (
          <p className="mb-4 flex items-center gap-2 font-semibold text-brand-dark"><CircleCheck className="size-5" aria-hidden /> Your page is live. Share this link.</p>
        )}
        {isDraft && <p className="mb-4 text-muted">Your page will be at this address once you publish.</p>}
        <PublicLink event={event} />
      </section>
      {!isDraft && <Button variant="secondary" to={`/events/${event.id}`}>Go to registrations and statistics</Button>}
    </div>
  );
}
