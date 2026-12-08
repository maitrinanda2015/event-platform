import { useId } from 'react';
import { plural } from '@/lib/format';

export function TicketPicker({ tickets, value, onChange, error }) {
  const name = useId();
  return (
    <fieldset data-field="ticketId" className="min-w-0">
      <legend className="mb-2 font-semibold">Ticket <span aria-hidden>*</span></legend>
      <div className="grid gap-3 @2xl:grid-cols-2">
        {tickets.map((ticket) => {
          const isSoldOut = ticket.seatsLeft === 0;
          return (
            <label
              key={ticket.id}
              className="flex items-start gap-3 rounded-(--lp-radius) border-2 border-(--lp-line) p-4 has-checked:border-(--lp-primary) has-checked:bg-(--lp-surface) has-disabled:cursor-not-allowed has-disabled:opacity-60"
            >
              <input
                type="radio"
                name={name}
                className="mt-0.5 size-5 shrink-0 accent-(--lp-primary)"
                checked={value === ticket.id}
                disabled={isSoldOut}
                onChange={() => onChange(ticket.id)}
              />
              <span className="min-w-0">
                <span className="block font-bold wrap-break-word">{ticket.name}</span>
                {ticket.description && <span className="block text-(--lp-muted)">{ticket.description}</span>}
                <span className="mt-1 block text-sm font-semibold">
                  {isSoldOut ? 'Sold out' : `${plural(ticket.seatsLeft, 'seat')} left`}
                </span>
              </span>
            </label>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-sm font-semibold text-(--lp-danger)">{error}</p>}
    </fieldset>
  );
}
