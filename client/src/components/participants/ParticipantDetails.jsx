import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { ErrorState, Skeleton } from '@/components/ui/Feedback';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/format';

const EMAIL_STATUS = {
  pending: 'Being sent',
  sent: 'Sent',
  saved: 'Saved to the local outbox (no mail server is set up)',
  failed: 'Could not be sent',
};

function Answer({ answer, fileUrl }) {
  if (answer.value === '' || answer.value?.length === 0) return <span className="text-muted">Not answered</span>;
  if (answer.type === 'file') {
    return <a href={fileUrl} className="inline-flex items-center gap-1.5 font-semibold text-brand underline"><Download className="size-4 shrink-0" aria-hidden />{answer.value}</a>;
  }
  return Array.isArray(answer.value) ? answer.value.join(', ') : answer.value;
}

function Rows({ rows }) {
  return (
    <dl className="divide-y divide-line">
      {rows.map(([label, value], index) => (
        <div key={index} className="py-3">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-0.5 whitespace-pre-line wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ParticipantDetails({ eventId, registrationId, onClose }) {
  const path = `/events/${eventId}/registrations/${registrationId}`;
  const { data, error, refetch } = useQuery({ queryKey: ['event', eventId, 'registration', registrationId], queryFn: () => api.get(path) });
  const registration = data?.registration;

  return (
    <Dialog side title={registration?.participant.name ?? 'Participant'} onClose={onClose}>
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!registration && !error && <Skeleton className="h-96" />}
      {registration && (
        <>
          <Rows
            rows={[
              ['Registration ID', registration.registrationId],
              ['Ticket', registration.ticket],
              ['Registered', formatDateTime(registration.createdAt)],
              ['Confirmation email', EMAIL_STATUS[registration.emailStatus]],
            ]}
          />
          <h3 className="mt-6 font-display font-bold">Answers</h3>
          <Rows
            rows={registration.answers.map((answer) => [
              answer.label,
              <Answer key={answer.fieldId} answer={answer} fileUrl={`/api${path}/files/${answer.fieldId}`} />,
            ])}
          />
        </>
      )}
    </Dialog>
  );
}
