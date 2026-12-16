import { object } from 'zod/mini';
import {
  accountRole,
  emailSchema,
  passwordSchema,
  personNameSchema,
  phoneNumberSchema,
} from '@/entities/account';
import { hasPastDoctorDates } from '@/entities/doctor';
import type { Office } from '@/entities/office';
import type { Specialization } from '@/entities/specialization';
import { firstIssueMessage, guidSchema } from '@/shared/lib/validation';
export const createDoctorSchema = object({
  email: emailSchema,
  password: passwordSchema,
  firstName: personNameSchema,
  lastName: personNameSchema,
  phoneNumber: phoneNumberSchema,
});

export const doctorPageSize = 9;

export type DoctorFilter = {
  officeId: string;
  specializationId: string;
  workStartDate: string;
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

export function validateCreateDoctor(
  values: CreateDoctorValues,
  offices: readonly Office[],
  specializations: readonly Specialization[],
): string | null {
  const fieldMessage = firstIssueMessage(createDoctorSchema, values);
  if (fieldMessage !== null) {
    return fieldMessage;
  }
  if (!hasPastDoctorDates(values.birthDate, values.workStartDate)) {
    return 'Birth date and work start date must be in the past.';
  }
  const officeIsListed = offices.some(
    (office) =>
      guidSchema.safeParse(office.id).success && office.id === values.officeId,
  );
  const specializationIsListed = specializations.some(
    (specialization) =>
      guidSchema.safeParse(specialization.id).success &&
      specialization.id === values.specializationId,
  );
  if (!officeIsListed || !specializationIsListed) {
    return 'Choose an office and a specialization.';
  }
  return null;
}
