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
import { accountRoleLabel } from '@/entities/account';
import type { Account } from '@/entities/account';
import type { Patient } from '@/entities/patient';

export type AccountFieldErrors = Partial<
  Pick<Account, 'email' | 'phoneNumber'>
>;

export type PatientFieldErrors = Partial<
  Pick<Patient, 'birthDate' | 'insuranceNumber'>
>;

export function emptyPersonalMessage(role: number): string {
  const name = accountRoleLabel(role).toLocaleLowerCase();
  return `This account has no ${name} profile.`;
}

export function formatProfileDate(value: string): string {
  const date = dayjs(value);
  return date.isValid() ? date.format('DD MMM YYYY') : value;
}

export function validateAccountDetails(values: Account): AccountFieldErrors {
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

export function validatePatientDetails(values: Patient): PatientFieldErrors {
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

export function createUpdateAccountDto(values: Account): UpdateAccountDto {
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

export function createUpdatePatientDto(values: Patient): UpdatePatientDto {
  return {
    id: values.id,
    birthDate: toIsoDate(values.birthDate),
    insuranceNumber: values.insuranceNumber.trim(),
  };
}
