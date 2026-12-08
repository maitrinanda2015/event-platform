import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { getEventStatus } from '@/lib/eventStatus';
import { formatDate, formatTime, plural } from '@/lib/format';

function DateTile({ event }) {
  const part = (options) => new Intl.DateTimeFormat('en-IN', { ...options, timeZone: event.timezone }).format(new Date(event.startsAt));
  return (
    <div aria-hidden className="grid size-13 shrink-0 place-content-center rounded-lg bg-brand-soft text-center text-brand-dark">
      <span className="font-display text-xl font-bold leading-none">{part({ day: 'numeric' })}</span>
      <span className="mt-0.5 text-xs font-semibold">{part({ month: 'short' })}</span>
    </div>
  );
}

export function EventList({ events }) {
  return (
    <ul className="divide-y divide-line">
      {events.map((event) => {
        const status = getEventStatus(event);
        return (
          <li key={event.id}>
            <Link to={`/events/${event.id}`} className="flex items-center gap-4 px-4 py-3.5 hover:bg-ground/60 sm:px-5">
              <DateTile event={event} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{event.name}</p>
                <p className="truncate text-sm text-muted">
                  {formatDate(event.startsAt, event.timezone)}, {formatTime(event.startsAt, event.timezone)}, {event.mode === 'online' ? 'online' : event.venue}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <Badge tone={status.tone}>{status.label}</Badge>
                <p className="mt-1 text-sm text-muted">{plural(event.registeredCount, 'registration')}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
