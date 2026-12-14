export const adminRole = 1;
export const doctorRole = 3;
export const doctorPageSize = 9;

export type DoctorSummary = {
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

export type DoctorFilter = {
  officeId: string;
  specializationId: string;
  workStartDate: string;
};

export type DoctorCatalogPage = {
  items: DoctorSummary[];
  totalPages: number;
  pageNumber: number;
};

export const emptyDoctorFilter: DoctorFilter = {
  officeId: '',
  specializationId: '',
  workStartDate: '',
};

export type CreateDoctorValues = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  middleName: string;
  phoneNumber: string;
  birthDate: string;
  workStartDate: string;
  officeId: string;
  specializationId: string;
};

export const emptyCreateDoctor: CreateDoctorValues = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  middleName: '',
  phoneNumber: '',
  birthDate: '',
  workStartDate: '',
  officeId: '',
  specializationId: '',
};

export function doctorName(doctor: DoctorSummary): string {
  const middle = doctor.middleName?.trim() ?? '';
  return [doctor.firstName, middle, doctor.lastName]
    .filter((part) => part.length > 0)
    .join(' ');
}

export function canEditDoctor(role: number | null | undefined): boolean {
  return role === adminRole;
}

export { dateInputValue, toIsoDate } from '@/shared/lib/iso-date';
