import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { ErrorState, Skeleton } from '@/components/ui/Feedback';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { AdminTable } from './AdminTable';

export function AdminOrganizations() {
  const queryClient = useQueryClient();
  const [deactivating, setDeactivating] = useState(null);
  const { data, isPending, error, refetch } = useQuery({ queryKey: ['admin', 'organizations'], queryFn: () => api.get('/admin/organizations') });

  const setActive = useMutation({
    mutationKey: ['admin', 'organizations'],
    mutationFn: ({ id, isActive }) => api.patch(`/admin/organizations/${id}`, { isActive }),
    onSuccess: (_, { isActive }) => {
      toast.success(isActive ? 'Organization activated' : 'Organization deactivated');
      return queryClient.invalidateQueries({ queryKey: ['admin', 'organizations'] });
    },
    onError: (failure) => toast.error(failure.message),
    onSettled: () => setDeactivating(null),
  });

  if (isPending) return <Skeleton className="h-72" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const columns = [
    ['Organization', ({ name, email }) => <><span className="font-semibold">{name}</span><span className="block text-muted">{email}</span></>],
    ['Joined', ({ createdAt }) => formatDate(createdAt)],
    ['Events', ({ events }) => events],
    ['Registrations', ({ registrations }) => registrations],
    ['Status', ({ isActive }) => <Badge tone={isActive ? 'success' : 'danger'}>{isActive ? 'Active' : 'Deactivated'}</Badge>],
    ['Action', (organization) =>
      organization.isActive ? (
        <Button variant="dangerGhost" size="sm" onClick={() => setDeactivating(organization)}>Deactivate</Button>
      ) : (
        <Button variant="secondary" size="sm" onClick={() => setActive.mutate({ id: organization.id, isActive: true })}>Activate</Button>
      )],
  ];

  return (
    <>
      <AdminTable rows={data.organizations} columns={columns} searchLabel="Search organizations" searchText={({ name, email }) => `${name} ${email}`} />
      {deactivating && (
        <ConfirmDialog
          title={`Deactivate ${deactivating.name}?`}
          confirmLabel="Deactivate"
          danger
          loading={setActive.isPending}
          onConfirm={() => setActive.mutate({ id: deactivating.id, isActive: false })}
          onClose={() => setDeactivating(null)}
        >
          They are logged out at once and their event pages go offline. Nothing is deleted, and you can activate them again.
        </ConfirmDialog>
      )}
    </>
  );
}
