import QRCode from 'qrcode';
import { formatLongDate, formatTimeRange } from './format';
import { readableOn } from './theme';

const WIDTH = 1200;
const HEIGHT = 520;
const STUB = 380; // The part with the QR code
const FONT = "'Figtree Variable', sans-serif";

/** Draws text over several lines, shortening the last one, and returns the y below it. */
function drawWrapped(context, text, x, y, maxWidth, lineHeight, maxLines) {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    const candidate = `${lines.at(-1)} ${word}`.trim();
    if (context.measureText(candidate).width <= maxWidth || !lines.at(-1)) lines[lines.length - 1] = candidate;
    else lines.push(word);
  }
  const visible = lines.slice(0, maxLines);
  if (lines.length > maxLines) visible[maxLines - 1] += '…';
  visible.forEach((line, index) => context.fillText(line, x, y + index * lineHeight, maxWidth));
  return y + visible.length * lineHeight;
}

/** Draws the ticket in the browser, so names in any script use the fonts already on the device. */
export async function downloadTicket({ event, registration, url }) {
  await document.fonts.ready;
  const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  const context = canvas.getContext('2d');
  const left = 56;
  const textWidth = WIDTH - STUB - left * 2;

  context.fillStyle = event.theme.primary;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = '#ffffff';
  context.fillRect(WIDTH - STUB, 0, STUB, HEIGHT);

  context.fillStyle = readableOn(event.theme.primary);
  context.textBaseline = 'top';
  context.font = `700 54px ${FONT}`;
  const below = drawWrapped(context, event.name, left, 52, textWidth, 62, 2);
  context.font = `500 28px ${FONT}`;
  context.fillText(formatLongDate(event.startsAt, event.timezone), left, below + 14, textWidth);
  context.fillText(formatTimeRange(event), left, below + 52, textWidth);
  drawWrapped(context, event.mode === 'online' ? 'Online event' : event.venue, left, below + 90, textWidth, 36, 2);
  context.font = `700 38px ${FONT}`;
  context.fillText(registration.name, left, HEIGHT - 124, textWidth);
  context.font = `500 28px ${FONT}`;
  context.fillText(registration.ticket, left, HEIGHT - 76, textWidth);

  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, url, { width: 300, margin: 1 });
  context.drawImage(qr, WIDTH - STUB + (STUB - qr.width) / 2, 64);
  context.fillStyle = '#111111';
  context.textAlign = 'center';
  context.font = `700 30px ${FONT}`;
  context.fillText(registration.registrationId, WIDTH - STUB / 2, 400, STUB - 40);

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `ticket-${registration.registrationId}.png`;
  link.click();
}
