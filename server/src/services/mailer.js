import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { Registration } from '../models/Registration.js';
import { escapeHtml } from '../utils/text.js';

const transport = env.smtp.host
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
      connectionTimeout: 10_000,
    })
  : null;

const formatDate = (date, timezone) =>
  new Intl.DateTimeFormat('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short', timeZone: timezone,
  }).format(date);

function buildConfirmation(event, registration) {
  const { participant, registrationId, ticket } = registration;
  const ticketUrl = `${env.clientUrl}/event/${event.slug}/registration/${registrationId}`;
  const details = [
    ['Registration ID', registrationId],
    ['Ticket', ticket.name],
    ['When', formatDate(event.startsAt, event.timezone)],
    ['Where', event.mode === 'online' ? event.onlineUrl || 'Online' : event.venue],
  ];
  const rows = details.map(([label, value]) => `
    <tr>
      <td style="padding:8px 20px 8px 0;color:#5c6b67;vertical-align:top">${label}</td>
      <td style="padding:8px 0;font-weight:600">${escapeHtml(value)}</td>
    </tr>`).join('');

  return {
    from: env.mailFrom,
    to: participant.email,
    replyTo: event.contactEmail,
    subject: `You're registered for ${event.name}`,
    text: [
      `Hi ${participant.name},`,
      `You're registered for ${event.name}.`,
      details.map(([label, value]) => `${label}: ${value}`).join('\n'),
      `Your ticket: ${ticketUrl}`,
      `Questions? Reply to this email or write to ${event.contactEmail}.`,
    ].join('\n\n'),
    html: `<!doctype html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:24px;background:#f3f6f5;font-family:Arial,sans-serif;color:#14211e">
  <div style="max-width:520px;margin:auto;background:#fff;border-radius:12px;padding:32px">
    <p style="margin:0 0 12px">Hi ${escapeHtml(participant.name)},</p>
    <h1 style="font-size:22px;margin:0 0 20px">You're registered for ${escapeHtml(event.name)}</h1>
    <table style="border-collapse:collapse;font-size:15px">${rows}</table>
    <p style="margin:28px 0">
      <a href="${ticketUrl}" style="background:#0b5d51;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">View your ticket</a>
    </p>
    <p style="margin:0;font-size:14px;color:#5c6b67">Questions? Reply to this email or write to ${escapeHtml(event.contactEmail)}.</p>
  </div>
</body></html>`,
  };
}

async function deliver(message, fileName) {
  if (transport) {
    await transport.sendMail(message);
    return 'sent';
  }
  // No SMTP configured: keep the email as a file that can be opened in a browser.
  await mkdir(env.outboxDir, { recursive: true });
  await writeFile(path.join(env.outboxDir, `${fileName}.html`), message.html);
  return 'saved';
}

/** Never throws: a mail problem must not undo a registration that is already saved. */
export async function sendConfirmationEmail(event, registration) {
  let emailStatus;
  try {
    emailStatus = await deliver(buildConfirmation(event, registration), registration.registrationId);
  } catch (error) {
    console.error(`Confirmation email for ${registration.registrationId} failed:`, error.message);
    emailStatus = 'failed';
  }
  await Registration.updateOne({ _id: registration._id }, { emailStatus }).catch(() => {});
}
