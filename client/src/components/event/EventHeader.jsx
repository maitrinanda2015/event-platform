import { Pencil } from 'lucide-react';
import { NavLink } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';
import { getEventStatus } from '@/lib/eventStatus';
import { formatLongDate, formatTimeRange } from '@/lib/format';

export function EventHeader({ event }) {
  const status = getEventStatus(event);
  const tabs = [[`/events/${event.id}`, 'Overview'], [`/events/${event.id}/participants`, 'Participants']];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="min-w-0 wrap-break-word font-display text-2xl font-bold sm:text-3xl">{event.name}</h1>
            <Badge tone={status.tone}>{status.label}</Badge>
          </div>
          <p className="mt-1 text-muted">{formatLongDate(event.startsAt, event.timezone)}, {formatTimeRange(event)}</p>
        </div>
        <Button variant="secondary" icon={Pencil} to={`/events/${event.id}/edit/details`}>Edit event</Button>
      </div>
      {event.takenDownAt && <Alert>The platform took this event down, so visitors cannot open it. Reason: {event.takedownReason}</Alert>}
      <nav aria-label="Event" className="flex gap-1 border-b border-line">
        {tabs.map(([to, label]) => (
          <NavLink key={to} to={to} end className="border-b-2 border-transparent px-3 py-2.5 text-sm font-semibold text-muted hover:text-ink aria-[current=page]:border-brand aria-[current=page]:text-brand-dark">
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
