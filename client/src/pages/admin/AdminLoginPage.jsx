import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, Navigate } from 'react-router';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { LoginForm } from '@/components/layout/LoginForm';
import { useAdmin } from '@/hooks/useSession';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';

export function AdminLoginPage() {
  useTitle('Admin login');
  const queryClient = useQueryClient();
  const { data: admin } = useAdmin();
  const login = useMutation({
    mutationKey: ['admin', 'login'],
    mutationFn: (credentials) => api.post('/admin/login', credentials),
    onSuccess: (data) => queryClient.setQueryData(['admin', 'session'], data.admin),
  });

  if (admin) return <Navigate to="/admin" replace />;

  return (
    <AuthLayout title="Platform admin" footer={<Link to="/login" className="font-semibold text-brand underline">Log in as an organization instead</Link>}>
      <LoginForm mutation={login} />
    </AuthLayout>
  );
}
