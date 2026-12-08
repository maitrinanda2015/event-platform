// The organizer's view of registrations: search, filters, export and the daily chart.
import mongoose from 'mongoose';
import { Registration } from '../models/Registration.js';
import { toCsv } from '../utils/csv.js';
import { escapeRegex } from '../utils/text.js';

const PAGE_SIZE = 20;

function buildFilter(event, { search, ticket, from, to }) {
  const filter = { event: event._id };
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ 'participant.name': pattern }, { 'participant.email': pattern }, { 'participant.phone': pattern }];
  }
  if (ticket) filter['ticket.id'] = new mongoose.Types.ObjectId(ticket);
  if (from || to) {
    filter.createdAt = { ...(from && { $gte: new Date(from) }), ...(to && { $lte: new Date(to) }) };
  }
  return filter;
}

export async function listParticipants(event, query) {
  const filter = buildFilter(event, query);
  const [items, total] = await Promise.all([
    Registration.find(filter)
      .select('-answers')
      .sort({ createdAt: -1, _id: -1 })
      .skip((query.page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    Registration.countDocuments(filter),
  ]);
  return { items, total, page: query.page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** One column per form field, plus columns for removed fields that older registrations still have. */
function getColumns(event, registrations) {
  const columns = new Map(event.formFields.map((field) => [field.id, field.label]));
  for (const { answers } of registrations) {
    for (const { fieldId, label } of answers) {
      if (!columns.has(fieldId)) columns.set(fieldId, `${label} (removed field)`);
    }
  }
  return columns;
}

export async function exportParticipants(event, query) {
  const registrations = await Registration.find(buildFilter(event, query)).sort({ createdAt: 1 }).lean();
  const columns = getColumns(event, registrations);
  // The Swedish locale writes dates as 2027-01-31 18:05, which spreadsheets sort correctly.
  const formatter = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'short', timeZone: event.timezone });

  const rows = registrations.map(({ registrationId, ticket, createdAt, answers }) => {
    const values = new Map(answers.map(({ fieldId, type, value }) => [fieldId, type === 'file' ? value?.name : value]));
    return [registrationId, ticket.name, formatter.format(createdAt), ...[...columns.keys()].map((id) => values.get(id))];
  });
  return toCsv(['Registration ID', 'Ticket', `Registered at (${event.timezone})`, ...columns.values()], rows);
}

/** [{ date: '2027-01-31', count: 4 }], in the event's time zone. Days without registrations are left out. */
export function countByDay(event) {
  const day = { $dateToString: { date: '$createdAt', format: '%Y-%m-%d', timezone: event.timezone } };
  return Registration.aggregate([
    { $match: { event: event._id } },
    { $group: { _id: day, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: '$_id', count: 1 } },
  ]);
}
