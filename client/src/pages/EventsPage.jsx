import { useQuery } from '@tanstack/react-query';
import { CalendarPlus, SearchX } from 'lucide-react';
import { useState } from 'react';
import { EventList } from '@/components/event/EventList';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/Feedback';
import { SelectField, TextField } from '@/components/ui/Field';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';

const isPast = (event) => event.availability.state === 'ended';
const isDraft = (event) => event.status === 'draft' && !isPast(event);

const FILTERS = {
  all: ['All events', () => true],
  upcoming: ['Upcoming', (event) => !isPast(event) && event.status === 'published'],
  draft: ['Drafts', isDraft],
  past: ['Past', isPast],
  cancelled: ['Cancelled', (event) => event.status === 'cancelled'],
};

export function EventsPage() {
  useTitle('Events');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const { data, isPending, error, refetch } = useQuery({ queryKey: ['events'], queryFn: () => api.get('/events') });

  if (isPending) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const matches = data.events
    .filter(FILTERS[filter][1])
    .filter((event) => event.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Events</h1>
      {data.events.length === 0 ? (
        <div className="card">
          <EmptyState icon={CalendarPlus} title="Create your first event" action={<Button to="/events/new">Create an event</Button>}>
            You can save it as a draft and publish it when it is ready.
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:max-w-xl sm:grid-cols-[1fr_11rem]">
            <TextField label="Search" type="search" placeholder="Event name" value={search} onChange={setSearch} />
            <SelectField label="Show" options={Object.entries(FILTERS).map(([key, [label]]) => [key, label])} value={filter} onChange={setFilter} />
          </div>
          <div className="card overflow-hidden">
            {matches.length > 0 ? <EventList events={matches} /> : <EmptyState icon={SearchX} title="No events match">Try another name or filter.</EmptyState>}
          </div>
        </>
      )}
    </div>
  );
}
