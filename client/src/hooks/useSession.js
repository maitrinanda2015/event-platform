import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { api } from '@/lib/api';

// A 401 means "not logged in", which is an answer rather than a failure.
async function fetchAccount(path, key) {
  try {
    return (await api.get(path))[key];
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export const useOrganization = () =>
  useQuery({ queryKey: ['session'], queryFn: () => fetchAccount('/auth/me', 'organization'), staleTime: 60_000 });

export const useAdmin = () =>
  useQuery({ queryKey: ['admin', 'session'], queryFn: () => fetchAccount('/admin/me', 'admin'), staleTime: 60_000 });

export function useLogout(path, redirectTo) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: () => api.post(path),
    onSuccess: () => {
      navigate(redirectTo);
      queryClient.clear(); // The next person on this browser must not see cached data.
    },
  });
}
