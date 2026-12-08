import { plural } from '@/lib/format';

const DAYS_SHOWN = 30;

const formatDay = (date) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(date));

/** The last 30 days in the event's time zone. The API leaves out days without registrations. */
function fillDays(days, timezone) {
  const counts = new Map(days.map(({ date, count }) => [date, count]));
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return Array.from({ length: DAYS_SHOWN }, (_, index) => {
    const date = new Date(`${today}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - (DAYS_SHOWN - 1 - index));
    const key = date.toISOString().slice(0, 10);
    return { date: key, count: counts.get(key) ?? 0 };
  });
}

/** One bar per day. Hover over a day to read its value; a hidden table serves screen readers. */
export function RegistrationsChart({ days, timezone }) {
  const filled = fillDays(days, timezone);
  const highest = Math.max(...filled.map(({ count }) => count));
  const total = filled.reduce((sum, { count }) => sum + count, 0);

  if (total === 0) return <p className="text-muted">No registrations in the last 30 days.</p>;

  return (
    <figure>
      <figcaption className="mb-3 text-sm text-muted">{plural(total, 'registration')} in the last 30 days</figcaption>
      <div aria-hidden className="flex gap-2 text-xs text-muted tabular-nums">
        <div className="flex h-40 flex-col justify-between text-right"><span className="-mt-2">{highest}</span><span className="-mb-2">0</span></div>
        <div className="min-w-0 flex-1">
          <div className="flex h-40 items-stretch gap-0.5 border-b border-t border-b-muted/50 border-t-line">
            {filled.map(({ date, count }, index) => (
              <div key={date} className="group relative flex max-w-6 flex-1 items-end hover:bg-ground">
                <div className="w-full rounded-t bg-brand group-hover:bg-brand-dark" style={{ height: `${(count / highest) * 100}%` }} />
                <div className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-md bg-ink px-2 py-1 text-white group-hover:block ${index > DAYS_SHOWN / 2 ? 'right-0' : 'left-0'}`}>
                  {formatDay(date)}: {count}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex max-w-[49rem] justify-between"><span>{formatDay(filled[0].date)}</span><span>Today</span></div>
        </div>
      </div>
      <table className="sr-only">
        <caption>Registrations per day</caption>
        <thead><tr><th>Day</th><th>Registrations</th></tr></thead>
        <tbody>
          {filled.filter(({ count }) => count > 0).map(({ date, count }) => <tr key={date}><td>{formatDay(date)}</td><td>{count}</td></tr>)}
        </tbody>
      </table>
    </figure>
  );
}
