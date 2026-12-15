import { accountRole } from '@/entities/account';
import type { Doctor } from '@/entities/doctor';

export const doctorPageSize = 9;

export type DoctorFilter = {
  officeId: string;
  specializationId: string;
  workStartDate: string;
};

export type DoctorCatalogPage = {
  items: Doctor[];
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

export function canEditDoctor(role: number | null | undefined): boolean {
  return role === accountRole.admin;
}

export { dateInputValue, toIsoDate } from '@/shared/lib/iso-date';
