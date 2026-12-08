import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Download, SearchX, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { EventHeader } from '@/components/event/EventHeader';
import { ParticipantDetails } from '@/components/participants/ParticipantDetails';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, PageSkeleton, Skeleton } from '@/components/ui/Feedback';
import { SelectField, TextField } from '@/components/ui/Field';
import { useEvent } from '@/hooks/useEvent';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';
import { formatDateTime, plural } from '@/lib/format';

const NO_FILTERS = { search: '', ticket: '', from: '', to: '' };

/** Whole days in the organizer's time zone, sent to the API as exact moments. */
function toQuery({ search, ticket, from, to }) {
  const query = new URLSearchParams();
  if (search.trim()) query.set('search', search.trim());
  if (ticket) query.set('ticket', ticket);
  if (from) query.set('from', new Date(`${from}T00:00:00`).toISOString());
  if (to) query.set('to', new Date(`${to}T23:59:59.999`).toISOString());
  return query.toString();
}

function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function ParticipantTable({ items, onOpen }) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="border-b border-line text-muted max-md:sr-only">
        <tr>
          {['Name', 'Contact', 'Ticket', 'Registered', 'Registration ID'].map((heading) => <th key={heading} scope="col" className="px-5 py-3 font-semibold">{heading}</th>)}
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {items.map(({ id, participant, ticket, createdAt, registrationId }) => (
          <tr key={id} className="relative hover:bg-ground/60 max-md:block max-md:px-4 max-md:py-3 md:[&>td]:px-5 md:[&>td]:py-3 max-md:[&>td]:block">
            <td className="font-semibold">
              {/* The button covers the whole row. */}
              <button type="button" onClick={() => onOpen(id)} className="text-left wrap-anywhere after:absolute after:inset-0">{participant.name}</button>
            </td>
            <td className="wrap-anywhere text-muted">{participant.email}{participant.phone && <span className="block">{participant.phone}</span>}</td>
            <td>{ticket}</td>
            <td className="text-muted">{formatDateTime(createdAt)}</td>
            <td className="text-muted tabular-nums">{registrationId}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Pagination({ page, pages, onChange }) {
  if (pages === 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between border-t border-line px-4 py-2">
      <Button variant="ghost" size="sm" icon={ChevronLeft} disabled={page === 1} onClick={() => onChange(page - 1)}>Previous</Button>
      <span className="text-sm text-muted">Page {page} of {pages}</span>
      <Button variant="ghost" size="sm" disabled={page === pages} onClick={() => onChange(page + 1)}>Next <ChevronRight className="size-4" aria-hidden /></Button>
    </nav>
  );
}

export function ParticipantsPage() {
  const { eventId } = useParams();
  const { data: event, isPending, error, refetch } = useEvent(eventId);
  useTitle(event && `${event.name} participants`);

  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const query = useDebounced(toQuery(filters));
  const isFiltered = Object.values(filters).some(Boolean);

  const list = useQuery({
    queryKey: ['event', eventId, 'registrations', query, page],
    queryFn: () => api.get(`/events/${eventId}/registrations?${query}&page=${page}`),
    placeholderData: keepPreviousData, // Keeps the table in place while the next page loads
    enabled: Boolean(event),
  });

  if (isPending) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const bind = (field) => ({
    value: filters[field],
    onChange: (value) => {
      setFilters((current) => ({ ...current, [field]: value }));
      setPage(1);
    },
  });
  const clear = () => {
    setFilters(NO_FILTERS);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <EventHeader event={event} />
      <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_12rem_10rem_10rem_auto]">
        <TextField label="Search" type="search" placeholder="Name, email or phone" maxLength={100} {...bind('search')} />
        <SelectField label="Ticket" placeholder="All tickets" options={event.availability.tickets.map(({ id, name }) => [id, name])} {...bind('ticket')} />
        <TextField label="Registered from" type="date" max={filters.to || undefined} {...bind('from')} />
        <TextField label="Registered until" type="date" min={filters.from || undefined} {...bind('to')} />
        <Button variant="secondary" icon={Download} href={`/api/events/${eventId}/registrations/export?${toQuery(filters)}`} download>Export CSV</Button>
      </div>

      <div className="card overflow-hidden">
        {list.isPending && <Skeleton className="m-5 h-72" />}
        {list.error && <ErrorState error={list.error} onRetry={list.refetch} />}
        {list.data && (
          <>
            <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line px-4 py-1.5 sm:px-5">
              <p aria-live="polite" className="text-sm font-semibold">{plural(list.data.total, 'participant')}</p>
              {isFiltered && <Button variant="ghost" size="sm" onClick={clear}>Clear filters</Button>}
            </div>
            {list.data.total > 0 && <ParticipantTable items={list.data.items} onOpen={setOpenId} />}
            {list.data.total === 0 && isFiltered && <EmptyState icon={SearchX} title="Nobody matches">Try fewer filters or another spelling.</EmptyState>}
            {list.data.total === 0 && !isFiltered && <EmptyState icon={Users} title="No participants yet">Share the public link to collect registrations.</EmptyState>}
            <Pagination page={page} pages={list.data.pages} onChange={setPage} />
          </>
        )}
      </div>
      {openId && <ParticipantDetails eventId={eventId} registrationId={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}
