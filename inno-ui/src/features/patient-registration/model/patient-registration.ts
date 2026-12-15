import type { RegisterPatientDto } from '@/shared/api/dto/profiles-dto';
import { toIsoDate } from '@/shared/lib/iso-date';
import { fieldIssueMessages, firstIssueMessage } from '@/shared/lib/validation';
import { accountContactSchema } from '@/entities/account';
import { nationalInsuranceFieldSchema } from '@/entities/patient';

export type PatientRegistrationValues = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  middleName: string;
  phoneNumber: string;
  birthDate: string;
  insuranceNumber: string;
};

export type PatientRegistrationErrors = Partial<
  Pick<PatientRegistrationValues, 'email' | 'phoneNumber' | 'insuranceNumber'>
>;

export const emptyPatientRegistration: PatientRegistrationValues = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  middleName: '',
  phoneNumber: '',
  birthDate: '',
  insuranceNumber: '',
};

export function validatePatientRegistration(
  values: PatientRegistrationValues,
): PatientRegistrationErrors {
  const errors: PatientRegistrationErrors = {};
  const messages = fieldIssueMessages(accountContactSchema, {
    email: values.email,
    phoneNumber: values.phoneNumber,
  });
  const email = messages.get('email');
  const phoneNumber = messages.get('phoneNumber');
  const insuranceNumber = firstIssueMessage(
    nationalInsuranceFieldSchema,
    values.insuranceNumber,
  );
  if (email !== undefined) {
    errors.email = email;
  }
  if (phoneNumber !== undefined) {
    errors.phoneNumber = phoneNumber;
  }
  if (insuranceNumber !== null) {
    errors.insuranceNumber = insuranceNumber;
  }
  return errors;
}

export function hasPatientRegistrationErrors(
  errors: PatientRegistrationErrors,
): boolean {
  return Object.keys(errors).length > 0;
}

export function createRegisterPatientDto(
  values: PatientRegistrationValues,
): RegisterPatientDto {
  const middleName = values.middleName.trim();
  const birthDate =
    values.birthDate.length === 0 ? '' : toIsoDate(values.birthDate);

  return {
    role: 'Patient',
    email: values.email.trim(),
    password: values.password,
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    middleName: middleName.length === 0 ? null : middleName,
    phoneNumber: values.phoneNumber.trim(),
    birthDate,
    photoId: null,
    insuranceNumber: values.insuranceNumber.trim(),
  };
}
