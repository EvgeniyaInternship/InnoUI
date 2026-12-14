import dayjs from 'dayjs';
import { isPastCalendarDate, toIsoDate } from '@/shared/lib/iso-date';
import {
  accountContactSchema,
  fieldIssueMessages,
  firstIssueMessage,
  nationalInsuranceFieldSchema,
} from '@/shared/lib/validation';
import type {
  UpdateAccountDto,
  UpdatePatientDto,
} from '@/shared/api/dto/profiles-dto';

export type AccountDetails = {
  id: string;
  email: string;
  phoneNumber: string;
  role: number;
  photoId: string | null;
  firstName: string;
  lastName: string;
  middleName: string;
  createdAt: string;
};

export type PatientDetails = {
  id: string;
  birthDate: string;
  insuranceNumber: string;
};

export type StaffDetails = {
  birthDate: string;
  workStartDate: string;
  officeId: string;
  specializationId: string | null;
};

export const adminRole = 1;
export const receptionistRole = 2;
export const doctorRole = 3;
export const patientRole = 4;

export type AccountFieldErrors = Partial<
  Pick<AccountDetails, 'email' | 'phoneNumber'>
>;

export type PatientFieldErrors = Partial<
  Pick<PatientDetails, 'birthDate' | 'insuranceNumber'>
>;

const roleLabels: Record<number, string> = {
  1: 'Admin',
  2: 'Receptionist',
  3: 'Doctor',
  4: 'Patient',
};

export function formatAccountRole(role: number): string {
  return roleLabels[role] ?? 'Account';
}

export function emptyPersonalMessage(role: number): string {
  const name = formatAccountRole(role).toLocaleLowerCase();
  return `This account has no ${name} profile.`;
}

export function formatProfileDate(value: string): string {
  const date = dayjs(value);
  return date.isValid() ? date.format('DD MMM YYYY') : value;
}

export function validateAccountDetails(
  values: AccountDetails,
): AccountFieldErrors {
  const errors: AccountFieldErrors = {};
  const messages = fieldIssueMessages(accountContactSchema, {
    email: values.email,
    phoneNumber: values.phoneNumber,
  });
  const email = messages.get('email');
  const phoneNumber = messages.get('phoneNumber');
  if (email !== undefined) {
    errors.email = email;
  }
  if (phoneNumber !== undefined) {
    errors.phoneNumber = phoneNumber;
  }
  return errors;
}

export function validatePatientDetails(
  values: PatientDetails,
): PatientFieldErrors {
  const errors: PatientFieldErrors = {};
  const insuranceNumber = firstIssueMessage(
    nationalInsuranceFieldSchema,
    values.insuranceNumber,
  );
  if (insuranceNumber !== null) {
    errors.insuranceNumber = insuranceNumber;
  }
  if (!isPastCalendarDate(values.birthDate)) {
    errors.birthDate = 'Birth date must be in the past.';
  }
  return errors;
}

export function hasFieldErrors(
  errors: AccountFieldErrors | PatientFieldErrors,
): boolean {
  return Object.keys(errors).length > 0;
}

export function createUpdateAccountDto(
  values: AccountDetails,
): UpdateAccountDto {
  const middleName = values.middleName.trim();
  return {
    id: values.id,
    phoneNumber: values.phoneNumber.trim(),
    email: values.email.trim(),
    role: values.role,
    photoId: values.photoId,
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    middleName: middleName.length === 0 ? null : middleName,
  };
}

export function createUpdatePatientDto(
  values: PatientDetails,
): UpdatePatientDto {
  return {
    id: values.id,
    birthDate: toIsoDate(values.birthDate),
    insuranceNumber: values.insuranceNumber.trim(),
  };
}
