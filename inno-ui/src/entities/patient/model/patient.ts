import { isPastCalendarDate } from '@/shared/lib/iso-date';

export type Patient = {
  id: string;
  birthDate: string;
  insuranceNumber: string;
};

export function isPastBirthDate(value: string): boolean {
  return isPastCalendarDate(value);
}
