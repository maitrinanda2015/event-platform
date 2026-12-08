import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { isValidPhone } from '@shared/formValidation';
import { UnsavedChangesDialog } from '@/components/event/StepFooter';
import { Button } from '@/components/ui/Button';
import { TextAreaField, TextField } from '@/components/ui/Field';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { useDraft } from '@/hooks/useDraft';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';

const toDraft = ({ name, phone, description, logo }) => ({ name, phone, description, logo });

export function SettingsPage() {
  useTitle('Organization');
  const { organization } = useOutletContext();
  const queryClient = useQueryClient();
  const { draft, setDraft, isDirty, markSaved, blocker } = useDraft(() => toDraft(organization));
  const [errors, setErrors] = useState({});

  const save = useMutation({
    mutationFn: () => api.put('/auth/me', draft),
    onSuccess: (data) => {
      queryClient.setQueryData(['session'], data.organization);
      markSaved(toDraft(data.organization));
      toast.success('Saved');
    },
    onError: (error) => {
      setErrors(error.fields ?? {});
      toast.error(error.message);
    },
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = {};
    if (!draft.name.trim()) found.name = 'Organization name is required';
    if (!isValidPhone(draft.phone.trim())) found.phone = 'Enter a valid phone number, 7 to 15 digits';
    setErrors(found);
    if (Object.keys(found).length === 0) save.mutate();
  };

  const bind = (field) => ({ value: draft[field], error: errors[field], onChange: (value) => setDraft((current) => ({ ...current, [field]: value })) });

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Organization</h1>
      <form noValidate onSubmit={handleSubmit} className="card space-y-5 p-5 sm:p-6">
        <ImageUpload label="Logo" shape="size-32" {...bind('logo')} />
        <TextField label="Organization name" required maxLength={120} {...bind('name')} />
        <TextField label="Email" value={organization.email} disabled hint="You log in with this address, so it cannot be changed here." onChange={() => {}} />
        <TextField label="Phone" type="tel" required {...bind('phone')} />
        <TextAreaField label="Description" maxLength={1000} {...bind('description')} />
        <Button type="submit" disabled={!isDirty} loading={save.isPending}>Save</Button>
      </form>
      <UnsavedChangesDialog blocker={blocker} />
    </div>
  );
}
