import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { ErrorState, Skeleton } from '@/components/ui/Feedback';
import { TextAreaField } from '@/components/ui/Field';
import { api } from '@/lib/api';
import { getEventStatus, publicPath } from '@/lib/eventStatus';
import { formatDate } from '@/lib/format';
import { AdminTable } from './AdminTable';

function TakedownDialog({ event, mutation, onClose }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (submitEvent) => {
    submitEvent.preventDefault();
    if (reason.trim()) mutation.mutate({ id: event.id, takenDown: true, reason });
    else setError('Give the organizer a reason');
  };

  return (
    <Dialog title={`Take down ${event.name}?`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <p className="text-muted">The public page goes offline and the organizer cannot publish it again. You can restore it later.</p>
        <TextAreaField label="Reason, shown to the organizer" required rows={3} maxLength={300} value={reason} error={error} onChange={setReason} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Go back</Button>
          <Button type="submit" variant="danger" loading={mutation.isPending}>Take down</Button>
        </div>
      </form>
    </Dialog>
  );
}

export function AdminEvents() {
  const queryClient = useQueryClient();
  const [takingDown, setTakingDown] = useState(null);
  const { data, isPending, error, refetch } = useQuery({ queryKey: ['admin', 'events'], queryFn: () => api.get('/admin/events') });

  const setTakedown = useMutation({
    mutationKey: ['admin', 'events'],
    mutationFn: ({ id, ...body }) => api.patch(`/admin/events/${id}`, body),
    onSuccess: (_, { takenDown }) => {
      toast.success(takenDown ? 'Event taken down' : 'Event restored');
      setTakingDown(null);
      return queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
    },
    onError: (failure) => toast.error(failure.message),
  });

  if (isPending) return <Skeleton className="h-72" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const columns = [
    ['Event', (event) =>
      event.status === 'draft' || event.takenDownAt ? (
        <span className="font-semibold">{event.name}</span>
      ) : (
        <a href={publicPath(event)} target="_blank" rel="noreferrer" className="font-semibold text-brand underline">{event.name}</a>
      )],
    ['Organization', ({ organization }) => organization],
    ['Date', ({ startsAt, timezone }) => formatDate(startsAt, timezone)],
    ['Registrations', ({ registeredCount }) => registeredCount],
    ['Status', (event) => {
      const { label, tone } = getEventStatus(event);
      return <><Badge tone={tone}>{label}</Badge>{event.takedownReason && <span className="mt-1 block text-muted">{event.takedownReason}</span>}</>;
    }],
    ['Action', (event) =>
      event.takenDownAt ? (
        <Button variant="secondary" size="sm" onClick={() => setTakedown.mutate({ id: event.id, takenDown: false })}>Restore</Button>
      ) : (
        <Button variant="dangerGhost" size="sm" onClick={() => setTakingDown(event)}>Take down</Button>
      )],
  ];

  return (
    <>
      <AdminTable rows={data.events} columns={columns} searchLabel="Search events" searchText={({ name, organization }) => `${name} ${organization}`} />
      {takingDown && <TakedownDialog event={takingDown} mutation={setTakedown} onClose={() => setTakingDown(null)} />}
    </>
  );
}
