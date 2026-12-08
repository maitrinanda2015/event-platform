import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { DetailsFields } from '@/components/event/DetailsFields';
import { UnsavedChangesDialog } from '@/components/event/StepFooter';
import { emptyDetails, toDetailsBody, validateDetails } from '@/components/event/detailsDraft';
import { Button } from '@/components/ui/Button';
import { useDraft } from '@/hooks/useDraft';
import { useTitle } from '@/hooks/useTitle';
import { useValidation } from '@/hooks/useValidation';
import { api } from '@/lib/api';
import { StepNav } from './EditorLayout';

export function NewEventPage() {
  useTitle('New event');
  const { organization } = useOutletContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { draft, setDraft, markSaved, blocker } = useDraft(() => emptyDetails(organization));
  const validation = useValidation(draft, validateDetails);

  const create = useMutation({
    mutationFn: () => api.post('/events', toDetailsBody(draft)),
    onSuccess: ({ event }) => {
      queryClient.setQueryData(['event', event.id], event);
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      markSaved(draft);
      toast.success('Draft created. Now design the page.', { id: 'save' });
      navigate(`/events/${event.id}/edit/page`, { replace: true });
    },
    onError: (error) => {
      validation.showServerErrors(error.fields);
      toast.error(error.message, { id: 'save' });
    },
  });

  const handleCreate = () => {
    if (validation.check()) create.mutate();
    else toast.error('Please check the highlighted fields', { id: 'save' });
  };

  return (
    <div>
      <h1 className="mb-4 font-display text-2xl font-bold">New event</h1>
      <StepNav />
      <div className="pt-6">
        <DetailsFields draft={draft} errors={validation.errors} update={(changes) => setDraft((current) => ({ ...current, ...changes }))} />
      </div>
      <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex items-center justify-between gap-3 border-t border-line bg-white px-4 py-3 sm:-mx-6 sm:px-6">
        <p className="text-sm text-muted">Saved as a draft. Nobody sees it until you publish.</p>
        <Button loading={create.isPending} onClick={handleCreate}>Create draft <ArrowRight className="size-4" aria-hidden /></Button>
      </div>
      <UnsavedChangesDialog blocker={blocker} />
    </div>
  );
}
