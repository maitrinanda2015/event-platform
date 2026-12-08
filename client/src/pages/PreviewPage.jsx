import { useParams } from 'react-router';
import { LandingPage } from '@/components/landing/LandingPage';
import { Button } from '@/components/ui/Button';
import { ErrorState, PageSkeleton } from '@/components/ui/Feedback';
import { useEvent } from '@/hooks/useEvent';
import { useTitle } from '@/hooks/useTitle';
import { toPreviewEvent } from '@/lib/preview';

/** The whole page as visitors will see it, including for events that are not published. */
export function PreviewPage() {
  const { eventId } = useParams();
  const { data: event, isPending, error, refetch } = useEvent(eventId);
  useTitle(event && `Preview: ${event.name}`);

  if (isPending) return <div className="p-6"><PageSkeleton /></div>;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-ink px-4 py-2 text-white">
        <p className="text-sm font-semibold">Preview of your saved page</p>
        <Button variant="secondary" size="sm" to={`/events/${eventId}/edit/page`}>Edit page</Button>
      </div>
      <LandingPage event={toPreviewEvent(event)} isPreview />
    </>
  );
}
