import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

// When a session expires in the middle of something, clear the cached account.
// The layouts see that and show the login page.
function handleExpiredSession(error, queryKey) {
  if (error.status !== 401) return;
  const sessionKey = queryKey?.[0] === 'admin' ? ['admin', 'session'] : ['session'];
  queryClient.setQueryData(sessionKey, null);
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: (error, query) => handleExpiredSession(error, query.queryKey) }),
  mutationCache: new MutationCache({
    onError: (error, variables, context, mutation) => handleExpiredSession(error, mutation.options.mutationKey),
  }),
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      // Retry network and server problems, but not answers such as "not found".
      retry: (failures, error) => failures < 2 && (error.status === 0 || error.status >= 500),
    },
  },
});
