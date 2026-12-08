const format = (date, options) => new Intl.DateTimeFormat('en-IN', options).format(new Date(date));

export const formatDate = (date, timeZone) =>
  format(date, { day: 'numeric', month: 'short', year: 'numeric', timeZone });

export const formatLongDate = (date, timeZone) =>
  format(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone });

export const formatTime = (date, timeZone) => format(date, { hour: 'numeric', minute: '2-digit', timeZone });

export const formatDateTime = (date, timeZone) => `${formatDate(date, timeZone)}, ${formatTime(date, timeZone)}`;

/** "10:00 am to 5:00 pm IST" in the event's own time zone, whoever is looking. */
export function formatTimeRange({ startsAt, endsAt, timezone }) {
  const end = format(endsAt, { hour: 'numeric', minute: '2-digit', timeZoneName: 'short', timeZone: timezone });
  return `${formatTime(startsAt, timezone)} to ${end}`;
}

export const formatNumber = (value) => new Intl.NumberFormat('en-IN').format(value);

export const plural = (count, one, many = `${one}s`) => `${formatNumber(count)} ${count === 1 ? one : many}`;

const pad = (value) => String(value).padStart(2, '0');

/** Date to the value of an <input type="date">, in the browser's time zone. */
export function toDateInput(value) {
  const date = new Date(value);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toTimeInput(value) {
  const date = new Date(value);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Date and time inputs to an ISO string, or '' when incomplete. */
export function fromInputs(date, time) {
  const parsed = new Date(`${date}T${time}`);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString();
}

export const browserTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Starts with a letter, as the API requires. */
export const newId = () => `f${crypto.getRandomValues(new Uint32Array(2)).reduce((id, part) => id + part.toString(36), '')}`;
