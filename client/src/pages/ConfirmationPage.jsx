import { useQuery } from '@tanstack/react-query';
import { CircleCheck, Download } from 'lucide-react';
import QRCode from 'qrcode';
import { useLocation, useParams } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Alert, ErrorState, PageSkeleton } from '@/components/ui/Feedback';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';
import { formatLongDate, formatTimeRange } from '@/lib/format';
import { readableOn } from '@/lib/theme';
import { downloadTicket } from '@/lib/ticketImage';

function Ticket({ event, registration, qrCode }) {
  const rows = [
    ['Date', formatLongDate(event.startsAt, event.timezone)],
    ['Time', formatTimeRange(event)],
    ['Place', event.mode === 'offline' ? event.venue : event.onlineUrl ? <a className="underline" href={event.onlineUrl}>{event.onlineUrl}</a> : 'Online. The organizer will send the link.'],
    ['Ticket', registration.ticket],
  ];
  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white sm:grid sm:grid-cols-[1fr_15rem]">
      <div className="min-w-0 p-6" style={{ background: event.theme.primary, color: readableOn(event.theme.primary) }}>
        <h2 className="wrap-break-word font-display text-2xl font-bold">{event.name}</h2>
        <dl className="mt-5 space-y-2.5">
          {rows.map(([label, value]) => (
            <div key={label} className="flex gap-3"><dt className="w-14 shrink-0">{label}</dt><dd className="min-w-0 font-semibold wrap-anywhere">{value}</dd></div>
          ))}
        </dl>
        <p className="mt-6 text-lg font-bold wrap-anywhere">{registration.name}</p>
      </div>
      <div className="flex flex-col items-center justify-center p-6 text-center">
        <img src={qrCode} alt="QR code of this ticket" className="size-40" />
        <p className="mt-3 text-sm text-muted">Registration ID</p>
        <p className="font-bold tabular-nums select-all">{registration.registrationId}</p>
      </div>
    </article>
  );
}

export function ConfirmationPage() {
  const { slug, registrationId } = useParams();
  const justRegistered = useLocation().state?.justRegistered;
  const url = `${window.location.origin}/event/${slug}/registration/${registrationId}`;
  useTitle('Your registration');

  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['confirmation', slug, registrationId],
    queryFn: async () => {
      const [confirmation, qrCode] = await Promise.all([
        api.get(`/public/events/${slug}/registrations/${registrationId}`),
        QRCode.toDataURL(url, { width: 320, margin: 1 }),
      ]);
      return { ...confirmation, qrCode };
    },
  });

  if (isPending) return <div className="mx-auto max-w-3xl p-6"><PageSkeleton /></div>;
  if (error) return <main className="grid min-h-dvh place-items-center"><ErrorState error={error} onRetry={refetch} /></main>;

  const { event, registration } = data;
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:py-16">
      {event.isCancelled && <Alert>This event has been cancelled. Contact {event.contactEmail} with questions.</Alert>}
      <div className="flex items-start gap-3">
        <CircleCheck className="mt-1 size-8 shrink-0 text-brand" aria-hidden />
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold">You are registered</h1>
          <p className="mt-1 wrap-anywhere text-muted">
            {justRegistered ? `We are sending a confirmation to ${registration.email}.` : `Registered with ${registration.email}.`} Show this ticket at the event.
          </p>
        </div>
      </div>
      <Ticket {...data} />
      <div className="flex flex-wrap gap-2">
        <Button icon={Download} onClick={() => downloadTicket({ event, registration, url }).catch(() => toast.error('The ticket could not be created. Take a screenshot instead.'))}>
          Download ticket
        </Button>
        <Button variant="secondary" to={`/event/${slug}`}>Back to the event page</Button>
      </div>
      <p className="text-muted">Questions? Write to <a href={`mailto:${event.contactEmail}`} className="font-semibold text-brand underline">{event.contactEmail}</a>.</p>
    </main>
  );
}
