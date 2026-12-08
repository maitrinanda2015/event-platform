import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { LandingPage } from '@/components/landing/LandingPage';
import { ErrorState, PageSkeleton } from '@/components/ui/Feedback';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';

export function PublicEventPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: event, isPending, error, refetch } = useQuery({
    queryKey: ['public-event', slug],
    queryFn: async () => (await api.get(`/public/events/${slug}`)).event,
    refetchInterval: 30_000, // Keeps the remaining seats current
  });
  useTitle(event?.name);

  if (isPending) return <div className="mx-auto max-w-5xl p-6"><PageSkeleton /></div>;
  // A failed background refresh must not replace a page someone is filling in.
  if (!event) return <main className="grid min-h-dvh place-items-center"><ErrorState error={error} onRetry={refetch} /></main>;

  const handleSubmit = async (form) => {
    try {
      const { registrationId } = await api.post(`/public/events/${slug}/registrations`, form);
      navigate(`/event/${slug}/registration/${registrationId}`, { state: { justRegistered: true } });
    } catch (failure) {
      // Seats or dates changed since the page loaded, so show the current state.
      if (failure.status === 409) refetch();
      throw failure;
    }
  };

  return <div className="[&>.landing]:min-h-dvh"><LandingPage event={event} onSubmit={handleSubmit} /></div>;
}
