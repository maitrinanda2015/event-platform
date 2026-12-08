import { Plus, Trash2 } from 'lucide-react';
import { useOutletContext } from 'react-router';
import { StepFooter } from '@/components/event/StepFooter';
import { Button } from '@/components/ui/Button';
import { NumberField, TextField } from '@/components/ui/Field';
import { useStepForm } from '@/hooks/useStepForm';
import { formatNumber, plural, toDateInput, toTimeInput } from '@/lib/format';
import { removeAt, updateAt } from '@/lib/immutable';

const toLocalInput = (value) => `${toDateInput(value)}T${toTimeInput(value)}`;
const toIso = (value) => new Date(value).toISOString();

const toDraft = (event) => ({
  tickets: event.availability.tickets.map(({ id, name, description, quantity }) => ({ id, name, description, quantity })),
  maxRegistrations: event.maxRegistrations,
  opensAt: toLocalInput(event.registrationOpensAt),
  closesAt: toLocalInput(event.registrationClosesAt),
});

const toBody = ({ opensAt, closesAt, ...draft }) => ({
  ...draft,
  registrationOpensAt: toIso(opensAt),
  registrationClosesAt: toIso(closesAt),
});

const isSeatCount = (value) => Number.isInteger(value) && value >= 1;

function validate({ tickets, maxRegistrations, opensAt, closesAt }) {
  const errors = {};
  const names = tickets.map((ticket) => ticket.name.trim().toLowerCase());
  tickets.forEach((ticket, index) => {
    if (!names[index]) errors[`tickets.${index}.name`] = 'Ticket name is required';
    else if (names.indexOf(names[index]) !== index) errors[`tickets.${index}.name`] = 'Ticket names must be different';
    if (!isSeatCount(ticket.quantity)) errors[`tickets.${index}.quantity`] = 'Enter a whole number, 1 or more';
  });
  if (maxRegistrations !== null && !isSeatCount(maxRegistrations)) errors.maxRegistrations = 'Enter a whole number, 1 or more';
  if (!opensAt) errors.registrationOpensAt = 'Opening date is required';
  if (!closesAt) errors.registrationClosesAt = 'Closing date is required';
  else if (closesAt <= opensAt) errors.registrationClosesAt = 'Closing date must be after the opening date';
  return errors;
}

export function TicketsStep() {
  const { event } = useOutletContext();
  const { draft, errors, update, footer } = useStepForm({ event, path: 'tickets', toDraft, toBody, validate, nextStep: 'publish' });
  const { tickets, maxRegistrations } = draft;

  const taken = new Map(event.availability.tickets.map((ticket) => [ticket.id, ticket.registeredCount]));
  const ticketTotal = tickets.reduce((total, ticket) => total + (ticket.quantity ?? 0), 0);
  const setTicket = (index, changes) => update({ tickets: updateAt(tickets, index, changes) });

  return (
    <>
      <div className="max-w-3xl space-y-5">
        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">Ticket categories</h2>
          <p className="mb-5 mt-1 text-muted">All tickets are free. Categories decide who can register and how many.</p>
          <ul className="space-y-4">
            {tickets.map((ticket, index) => {
              const registered = taken.get(ticket.id) ?? 0;
              return (
                <li key={index} className="rounded-lg border border-line p-4">
                  <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
                    <TextField label="Name" required placeholder="Student pass" maxLength={60} value={ticket.name} error={errors[`tickets.${index}.name`]} onChange={(name) => setTicket(index, { name })} />
                    <NumberField label="Seats" required min={1} value={ticket.quantity} error={errors[`tickets.${index}.quantity`]} onChange={(quantity) => setTicket(index, { quantity })} />
                    <TextField label="Who it is for" className="sm:col-span-2" placeholder="Bring your college ID card" maxLength={200} value={ticket.description} onChange={(description) => setTicket(index, { description })} />
                  </div>
                  <div className="mt-3 flex min-h-9 items-center justify-between gap-3">
                    <p className="text-sm text-muted">{registered > 0 ? `${plural(registered, 'person', 'people')} registered, so it cannot be removed` : ''}</p>
                    {tickets.length > 1 && registered === 0 && (
                      <Button variant="dangerGhost" size="sm" icon={Trash2} onClick={() => update({ tickets: removeAt(tickets, index) })}>Remove</Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <Button variant="secondary" icon={Plus} className="mt-4" onClick={() => update({ tickets: [...tickets, { name: '', description: '', quantity: 50 }] })}>
            Add ticket category
          </Button>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="mb-5 font-display text-lg font-bold">Limits and dates</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberField
              label="Most registrations for the whole event"
              className="sm:col-span-2"
              min={1}
              placeholder="No extra limit"
              hint={`Your tickets add up to ${plural(ticketTotal, 'seat')}. ${maxRegistrations && maxRegistrations < ticketTotal ? `Registration stops at ${formatNumber(maxRegistrations)}.` : 'Set a lower number here to stop earlier.'}`}
              value={maxRegistrations}
              error={errors.maxRegistrations}
              onChange={(value) => update({ maxRegistrations: value })}
            />
            <TextField label="Registration opens" type="datetime-local" required value={draft.opensAt} error={errors.registrationOpensAt} onChange={(opensAt) => update({ opensAt })} />
            <TextField label="Registration closes" type="datetime-local" required value={draft.closesAt} error={errors.registrationClosesAt} onChange={(closesAt) => update({ closesAt })} />
          </div>
        </section>
      </div>
      <StepFooter {...footer} />
    </>
  );
}
