import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { LoginForm } from '@/components/layout/LoginForm';
import { useOrganization } from '@/hooks/useSession';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';

export function LoginPage() {
  useTitle('Log in');
  const queryClient = useQueryClient();
  const { data: organization } = useOrganization();
  const location = useLocation();
  const [destination] = useState(location.state?.from ?? '/dashboard');
  const login = useMutation({
    mutationFn: (credentials) => api.post('/auth/login', credentials),
    onSuccess: (data) => queryClient.setQueryData(['session'], data.organization),
  });

  if (organization) return <Navigate to={destination} replace />;

  return (
    <AuthLayout title="Log in to your organization" footer={<>New here? <Link to="/signup" className="font-semibold text-brand underline">Create an organization</Link></>}>
      <LoginForm mutation={login} />
    </AuthLayout>
  );
}
