const calendarDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;

export function readCalendarDate(value: string): string | null {
  const match = calendarDatePattern.exec(value);
  if (match === null) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${match[1]}-${match[2]}-${match[3]}`;
}

export function calendarDateError(
  value: string,
  bounds?: { min?: string; max?: string },
): string {
  if (!calendarDatePattern.test(value)) {
    return '';
  }
  if (readCalendarDate(value) === null) {
    return 'Enter a real calendar date.';
  }
  if (bounds?.min !== undefined && value < bounds.min) {
    return `Date must be on or after ${bounds.min}.`;
  }
  if (bounds?.max !== undefined && value > bounds.max) {
    return `Date must be on or before ${bounds.max}.`;
  }
  return '';
}

export function isPastCalendarDate(value: string): boolean {
  const calendarDate = readCalendarDate(value);
  if (calendarDate === null || calendarDate > todayDateInputValue()) {
    return false;
  }
  return new Date(`${calendarDate}T00:00:00.000Z`).getTime() < Date.now();
}

export function toIsoDate(value: string): string {
  const calendarDate = readCalendarDate(value);
  if (calendarDate === null) {
    throw new Error('Enter a real calendar date.');
  }
  return new Date(`${calendarDate}T00:00:00.000Z`).toISOString();
}

export function dateInputValue(value: string): string {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  return match?.[1] ?? '';
}

export function todayDateInputValue(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
