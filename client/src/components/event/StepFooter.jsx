import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';

export function UnsavedChangesDialog({ blocker }) {
  if (blocker.state !== 'blocked') return null;
  return (
    <ConfirmDialog
      title="Leave without saving?"
      confirmLabel="Leave without saving"
      cancelLabel="Keep editing"
      danger
      onConfirm={blocker.proceed}
      onClose={blocker.reset}
    >
      Your latest changes on this page have not been saved.
    </ConfirmDialog>
  );
}

/** Stays at the bottom of the screen, so saving never needs scrolling. */
export function StepFooter({ isDirty, isSaving, onSave, blocker }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex items-center justify-between gap-3 border-t border-line bg-white px-4 py-3 sm:-mx-6 sm:px-6">
      <p className="text-sm text-muted" aria-live="polite">{isDirty ? 'Unsaved changes' : 'All changes saved'}</p>
      <div className="flex gap-2">
        <Button variant="secondary" disabled={!isDirty || isSaving} onClick={() => onSave()}>Save</Button>
        <Button loading={isSaving} onClick={() => onSave({ andContinue: true })}>
          <span><span className="max-sm:hidden">Save and </span><span className="max-sm:capitalize">continue</span></span>
          <ArrowRight className="size-4" aria-hidden />
        </Button>
      </div>
      <UnsavedChangesDialog blocker={blocker} />
    </div>
  );
}
