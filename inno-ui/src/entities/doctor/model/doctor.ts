import { formatPersonName } from '@/shared/lib/person-name';

export type Doctor = {
  id: string;
  accountId: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  birthDate: string;
  workStartDate: string;
  officeId: string;
  specializationId: string;
  email: string | null;
  phoneNumber: string | null;
  photoId: string | null;
  role: number;
};

export function doctorName(doctor: Doctor): string {
  return formatPersonName(doctor);
}
