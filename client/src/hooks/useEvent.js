import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useEvent = (eventId) =>
  useQuery({
    queryKey: ['event', eventId],
    queryFn: async () => (await api.get(`/events/${eventId}`)).event,
  });

/** Every event endpoint returns the updated event, so the cache is replaced instead of refetched. */
export function useSaveEvent(eventId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ method = 'put', path, body }) => (await api[method](`/events/${eventId}/${path}`, body)).event,
    onSuccess: (event) => {
      queryClient.setQueryData(['event', eventId], event);
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
