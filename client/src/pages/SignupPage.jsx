import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { MAX_FILE_MB } from '@shared/constants';
import { isValidEmail, isValidPhone } from '@shared/formValidation';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';
import { Field, TextAreaField, TextField } from '@/components/ui/Field';
import { useOrganization } from '@/hooks/useSession';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';

function validate({ name, email, phone, password, logo }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Organization name is required';
  if (!isValidEmail(email.trim())) errors.email = 'Enter a valid email address';
  if (!isValidPhone(phone.trim())) errors.phone = 'Enter a valid phone number, 7 to 15 digits';
  if (password.length < 8) errors.password = 'Use at least 8 characters';
  if (logo?.size > MAX_FILE_MB * 1024 * 1024) errors.logo = `Images must be ${MAX_FILE_MB} MB or smaller`;
  return errors;
}

export function SignupPage() {
  useTitle('Create an organization');
  const queryClient = useQueryClient();
  const { data: organization } = useOrganization();
  const [draft, setDraft] = useState({ name: '', email: '', phone: '', password: '', description: '', logo: null });
  const [errors, setErrors] = useState({});

  const signup = useMutation({
    mutationFn: () => {
      const form = new FormData();
      Object.entries(draft).forEach(([key, value]) => value && form.append(key, value));
      return api.post('/auth/signup', form);
    },
    onSuccess: (data) => queryClient.setQueryData(['session'], data.organization),
    onError: (error) => setErrors(error.fields ?? {}),
  });

  if (organization) return <Navigate to="/dashboard" replace />;

  const bind = (field) => ({
    value: draft[field],
    error: errors[field],
    onChange: (value) => {
      setDraft((current) => ({ ...current, [field]: value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
    },
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length === 0) signup.mutate();
  };

  return (
    <AuthLayout title="Create your organization" footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand underline">Log in</Link></>}>
      <form noValidate onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
        {signup.error && <div className="sm:col-span-2"><Alert>{signup.error.message}</Alert></div>}
        <TextField label="Organization name" required className="sm:col-span-2" autoComplete="organization" maxLength={120} {...bind('name')} />
        <TextField label="Email" type="email" required autoComplete="username" {...bind('email')} />
        <TextField label="Phone" type="tel" required autoComplete="tel" {...bind('phone')} />
        <TextField label="Password" type="password" required className="sm:col-span-2" autoComplete="new-password" hint="At least 8 characters" {...bind('password')} />
        <Field label="Logo" hint={`PNG, JPG or WebP, up to ${MAX_FILE_MB} MB`} error={errors.logo} className="sm:col-span-2">
          {(control) => (
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="control file:mr-3 file:font-semibold file:text-brand"
              {...control}
              onChange={(event) => bind('logo').onChange(event.target.files[0] ?? null)}
            />
          )}
        </Field>
        <TextAreaField label="Description" className="sm:col-span-2" rows={3} maxLength={1000} placeholder="What does your organization do?" {...bind('description')} />
        <Button type="submit" size="lg" className="sm:col-span-2" loading={signup.isPending}>Create organization</Button>
      </form>
    </AuthLayout>
  );
}
