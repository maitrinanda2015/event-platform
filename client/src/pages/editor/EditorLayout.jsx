import { Check, Eye } from 'lucide-react';
import { Link, NavLink, Outlet, useParams } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ErrorState, PageSkeleton } from '@/components/ui/Feedback';
import { useEvent } from '@/hooks/useEvent';
import { useTitle } from '@/hooks/useTitle';
import { getEventStatus } from '@/lib/eventStatus';

const STEPS = [['details', 'Details'], ['page', 'Event page'], ['form', 'Form'], ['tickets', 'Tickets'], ['publish', 'Publish']];

/** The five steps. For a new event only the first one can be opened, because nothing is saved yet. */
export function StepNav({ eventId }) {
  return (
    <nav aria-label="Event setup" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ol className="flex gap-1 border-b border-line">
        {STEPS.map(([path, label], index) => {
          const content = <><span className="tabular-nums">{index + 1}.</span> {label}</>;
          const style = 'block whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold';
          if (!eventId) {
            return (
              <li key={path}>
                <span aria-current={index === 0 ? 'step' : undefined} className={`${style} ${index === 0 ? 'border-brand text-brand-dark' : 'border-transparent text-muted/70'}`}>{content}</span>
              </li>
            );
          }
          return (
            <li key={path}>
              <NavLink to={`/events/${eventId}/edit/${path}`} className={`${style} border-transparent text-muted hover:text-ink aria-[current=page]:border-brand aria-[current=page]:text-brand-dark`}>
                {content}
              </NavLink>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function EditorLayout() {
  const { eventId } = useParams();
  const { data: event, isPending, error, refetch } = useEvent(eventId);
  useTitle(event && `Edit ${event.name}`);

  if (isPending) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const status = getEventStatus(event);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="min-w-0 wrap-break-word font-display text-2xl font-bold">
            <Link to={`/events/${event.id}`} className="hover:underline">{event.name}</Link>
          </h1>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={Eye} to={`/events/${event.id}/preview`} target="_blank">Full preview</Button>
          <Button variant="secondary" size="sm" icon={Check} to={`/events/${event.id}`}>Done</Button>
        </div>
      </div>
      <StepNav eventId={event.id} />
      <div className="pt-6">
        {/* The key starts each event with a fresh draft. */}
        <Outlet key={event.id} context={{ event }} />
      </div>
    </div>
  );
}
