const PLAIN_NUMBER_OR_PHONE = /^[+-]?[\d\s().-]+$/;

function toCell(value) {
  let text = Array.isArray(value) ? value.join('; ') : String(value ?? '');
  // Spreadsheets run cells starting with = + - @ as formulas, and participants control this text.
  if (/^[=+\-@\t\r]/.test(text) && !PLAIN_NUMBER_OR_PHONE.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** The leading BOM makes Excel read the file as UTF-8. */
export function toCsv(headers, rows) {
  return `\ufeff${[headers, ...rows].map((row) => row.map(toCell).join(',')).join('\r\n')}\r\n`;
}
