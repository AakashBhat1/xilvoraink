const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** "15 Aug 2026" for a date without a time, the same for every visitor. */
export function formatCalendarDate(value: string): string {
  if (!CALENDAR_DATE.test(value)) return value;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`));
}

/** Submission deadlines end at 23:59 Anywhere on Earth (UTC-12); the server closes them then. */
export function formatDeadline(value: string): string {
  return `${formatCalendarDate(value)}, 23:59 Anywhere on Earth`;
}

/** "1 Feb 2027, 15:30 GMT+5:30": a moment in the visitor's own timezone, with a month name. */
export function formatMoment(value: string): string {
  const moment = new Date(value);
  if (Number.isNaN(moment.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(moment);
}
