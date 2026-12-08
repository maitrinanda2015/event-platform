import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useDraft } from './useDraft';
import { useSaveEvent } from './useEvent';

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
  const [errors, setErrors] = useState({});

  const save = async ({ andContinue = false } = {}) => {
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error('Please check the highlighted fields');
      return;
    }
    try {
      if (isDirty) {
        const updated = await saveEvent.mutateAsync({ path, body: toBody(draft) });
        markSaved(toDraft(updated));
        toast.success('Saved');
      }
      if (andContinue) navigate(`/events/${event.id}/edit/${nextStep}`);
    } catch (error) {
      setErrors(error.fields ?? {});
      toast.error(error.message);
    }
  };

  return {
    draft,
    errors,
    update: (changes) => setDraft((current) => ({ ...current, ...changes })),
    footer: { isDirty, isSaving: saveEvent.isPending, onSave: save, blocker },
  };
}
