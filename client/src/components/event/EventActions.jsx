import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { useSaveEvent } from '@/hooks/useEvent';
import { api } from '@/lib/api';
import { plural } from '@/lib/format';

const ACTIONS = {
  publish: { label: 'Publish', done: 'Published. Anyone with the link can open the page.' },
  unpublish: {
    label: 'Unpublish',
    done: 'Unpublished. The page is hidden.',
    confirm: 'The public page will stop working until you publish again. Registrations are kept.',
  },
  close: { label: 'Close registration', done: 'Registration is closed' },
  reopen: { label: 'Reopen registration', done: 'Registration is open again' },
  cancel: {
    label: 'Cancel event',
    done: 'The event is cancelled',
    danger: true,
    confirm: 'The page stays online and tells visitors the event is cancelled. This cannot be undone. Participants are not emailed, so contact them yourself.',
  },
};

function availableActions(event) {
  if (event.status === 'cancelled') return [];
  if (event.status === 'draft') return event.takenDownAt ? ['cancel'] : ['publish', 'cancel'];
  return [event.registrationClosed ? 'reopen' : 'close', 'unpublish', 'cancel'];
}

/** Publish, unpublish, close, reopen, cancel and delete. */
export function EventActions({ event }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(null);
  const saveEvent = useSaveEvent(event.id);

  const run = (action) =>
    saveEvent.mutate(
      { method: 'post', path: 'status', body: { action } },
      {
        onSuccess: () => toast.success(ACTIONS[action].done),
        onError: (error) => toast.error(error.message),
        onSettled: () => setConfirming(null),
      },
    );

  const remove = useMutation({
    mutationFn: () => api.delete(`/events/${event.id}`),
    onSuccess: () => {
      navigate('/events');
      queryClient.removeQueries({ queryKey: ['event', event.id] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Event deleted');
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="flex flex-wrap gap-2">
      {availableActions(event).map((action) => {
        const { label, confirm, danger } = ACTIONS[action];
        return (
          <Button
            key={action}
            variant={action === 'publish' ? 'primary' : danger ? 'dangerGhost' : 'secondary'}
            loading={saveEvent.isPending && saveEvent.variables.body.action === action}
            onClick={() => (confirm ? setConfirming(action) : run(action))}
          >
            {label}
          </Button>
        );
      })}
      <Button variant="dangerGhost" onClick={() => setConfirming('delete')}>Delete event</Button>

      {confirming === 'delete' && (
        <ConfirmDialog title="Delete this event?" confirmLabel="Delete event" danger loading={remove.isPending} onConfirm={() => remove.mutate()} onClose={() => setConfirming(null)}>
          This deletes {event.name}, its page and {plural(event.registeredCount, 'registration')} for good.
        </ConfirmDialog>
      )}
      {confirming && confirming !== 'delete' && (
        <ConfirmDialog
          title={`${ACTIONS[confirming].label}?`}
          confirmLabel={ACTIONS[confirming].label}
          danger={ACTIONS[confirming].danger}
          loading={saveEvent.isPending}
          onConfirm={() => run(confirming)}
          onClose={() => setConfirming(null)}
        >
          {ACTIONS[confirming].confirm}
        </ConfirmDialog>
      )}
    </div>
  );
}
