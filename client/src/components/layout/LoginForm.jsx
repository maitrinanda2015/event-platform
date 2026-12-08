import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';
import { TextField } from '@/components/ui/Field';

/** Shared by the organization and admin logins. The mutation receives { email, password }. */
export function LoginForm({ mutation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = {};
    if (!email.trim()) found.email = 'Email is required';
    if (!password) found.password = 'Password is required';
    setErrors(found);
    if (Object.keys(found).length === 0) {
      mutation.mutate({ email, password }, { onError: (error) => setErrors(error.fields ?? {}) });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      {mutation.error && <Alert>{mutation.error.message}</Alert>}
      <TextField label="Email" type="email" autoComplete="username" value={email} error={errors.email} onChange={setEmail} />
      <TextField label="Password" type="password" autoComplete="current-password" value={password} error={errors.password} onChange={setPassword} />
      <Button type="submit" size="lg" className="w-full" loading={mutation.isPending}>Log in</Button>
    </form>
  );
}
