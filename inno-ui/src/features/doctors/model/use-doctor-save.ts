import { useState } from 'react';
import type { Dispatch, FormEvent, SetStateAction } from 'react';
import { hasPastDoctorDates, updateDoctor } from '@/entities/doctor';
import type { Doctor } from '@/entities/doctor';
import { guidSchema } from '@/shared/lib/validation';

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

export function useDoctorSave(
  doctor: Doctor | null,
  isAdmin: boolean,
  setDoctor: Dispatch<SetStateAction<Doctor | null>>,
) {
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const save = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (doctor === null) {
      return;
    }
    if (
      !guidSchema.safeParse(doctor.officeId).success ||
      !guidSchema.safeParse(doctor.specializationId).success
    ) {
      setError('Office and specialization must be identifiers.');
      return;
    }
    if (!hasPastDoctorDates(doctor.birthDate, doctor.workStartDate)) {
      setError(
        'Birth date and work start date must be real dates in the past.',
      );
      return;
    }
    setIsSaving(true);
    setError(null);
    setMessage(null);
    void updateDoctor(doctor, isAdmin)
      .then(() => {
        setMessage('Doctor updated.');
      })
      .catch((saveError: unknown) => {
        setMessage(null);
        setError(readLoadError(saveError, 'Could not update this doctor.'));
      })
      .finally(() => {
        setIsSaving(false);
      });
  };
  const patchDoctor = (patch: Partial<Doctor>): void => {
    setDoctor((current) =>
      current === null ? current : { ...current, ...patch },
    );
  };
  return { error, message, isSaving, save, patchDoctor };
}
