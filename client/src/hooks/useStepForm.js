import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useDraft } from './useDraft';
import { useSaveEvent } from './useEvent';
import { useValidation } from './useValidation';

// One id, so a success message replaces an earlier error instead of stacking on it.
const TOAST = { id: 'save' };

/**
 * What every step of the event editor needs: a local draft, validation, saving and moving on.
 *
 * toDraft(event)   builds the editable state from a saved event
 * toBody(draft)    builds the request body
 * validate(draft)  returns { path: message }, using the same paths as the API
 */
export function useStepForm({ event, path, toDraft, toBody = (draft) => draft, validate, nextStep }) {
  const navigate = useNavigate();
  const saveEvent = useSaveEvent(event.id);
  const { draft, setDraft, isDirty, markSaved, blocker } = useDraft(() => toDraft(event));
  const validation = useValidation(draft, validate);

  const save = async ({ andContinue = false } = {}) => {
    if (!validation.check()) {
      toast.error('Please check the highlighted fields', TOAST);
      return;
    }
    try {
      if (isDirty) {
        const updated = await saveEvent.mutateAsync({ path, body: toBody(draft) });
        markSaved(toDraft(updated));
        validation.reset();
        toast.success('Saved', TOAST);
      }
      if (andContinue) navigate(`/events/${event.id}/edit/${nextStep}`);
    } catch (error) {
      validation.showServerErrors(error.fields);
      toast.error(error.message, TOAST);
    }
  };

  return {
    draft,
    errors: validation.errors,
    update: (changes) => setDraft((current) => ({ ...current, ...changes })),
    footer: { isDirty, isSaving: saveEvent.isPending, onSave: save, blocker },
  };
}
