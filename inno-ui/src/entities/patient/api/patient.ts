import { httpClient } from '@/shared/api/http-client';
import type { EmptySuccess } from '@/shared/api/http-client';
import { profilesHttpOptions } from '@/shared/api/http-options';
import { profileFailureMessage } from '@/shared/api/profile-failure';
import { parsePatientDto } from '@/shared/api/dto/profiles-dto';
import type {
  PatientDto,
  UpdatePatientDto,
} from '@/shared/api/dto/profiles-dto';
import { currentPatientUrl, patientUrl } from '@/shared/config/auth';
import { dateInputValue, toIsoDate } from '@/shared/lib/iso-date';
import type { Patient } from '../model/patient';

export async function loadPatientDetails(): Promise<Patient | null> {
  const response = await httpClient.get<PatientDto>(currentPatientUrl, {
    ...profilesHttpOptions,
    fallbackMessage: 'Could not load personal information.',
    parse: parsePatientDto,
  });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(
      profileFailureMessage(response, 'Could not load personal information.'),
    );
  }
  return toPatient(response.data);
}

export async function updatePatientDetails(values: Patient): Promise<void> {
  const response = await httpClient.put<EmptySuccess, UpdatePatientDto>(
    patientUrl,
    toUpdatePatientDto(values),
    {
      ...profilesHttpOptions,
      fallbackMessage: 'Could not update personal information.',
    },
  );
  if (!response.ok) {
    throw new Error(
      profileFailureMessage(response, 'Could not update personal information.'),
    );
  }
}

function toPatient(patient: PatientDto): Patient {
  return {
    id: patient.id,
    birthDate: dateInputValue(patient.birthDate),
    insuranceNumber: patient.insuranceNumber,
  };
}

function toUpdatePatientDto(values: Patient): UpdatePatientDto {
  return {
    id: values.id,
    birthDate: toIsoDate(values.birthDate),
    insuranceNumber: values.insuranceNumber.trim(),
  };
}
