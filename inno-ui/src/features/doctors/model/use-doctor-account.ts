import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { accountRole } from '@/entities/account';
import {
  hasPastDoctorDates,
  loadDoctor,
  updateDoctor,
} from '@/entities/doctor';
import type { Doctor } from '@/entities/doctor';
import { authLoginUrl } from '@/shared/config/auth';
import { guidSchema } from '@/shared/lib/validation';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import { canEditDoctor } from './doctor';
import { useDoctorPractice } from './use-doctor-practice';
import { useDoctorRemoval } from './use-doctor-removal';

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

type UseDoctorAccountArgs = {
  doctorId: string;
  account: SignedInAccount | null;
  isSessionReady: boolean;
};

export function useDoctorAccount({
  doctorId,
  account,
  isSessionReady,
}: UseDoctorAccountArgs) {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loadedDoctorId, setLoadedDoctorId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const practice = useDoctorPractice(doctor?.id ?? null);
  const removal = useDoctorRemoval(doctor);
  const isAdmin = account?.role === accountRole.admin;
  useEffect(() => {
    if (!isSessionReady) {
      return;
    }
    if (account === null) {
      window.location.assign(authLoginUrl);
      return;
    }
    let isCurrent = true;
    void loadDoctor(doctorId)
      .then((nextDoctor) => {
        if (isCurrent) {
          setDoctor(nextDoctor);
        }
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setError(readLoadError(loadError, 'Could not load this doctor.'));
        }
      })
      .finally(() => {
        if (isCurrent) {
          setLoadedDoctorId(doctorId);
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [account, doctorId, isSessionReady]);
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
  return {
    doctor,
    error,
    lookupError: practice.lookupError,
    message,
    isLoading:
      !isSessionReady || account === null || loadedDoctorId !== doctorId,
    isSaving,
    offices: practice.offices,
    specializations: practice.specializations,
    services: practice.services,
    servicesReady: practice.servicesReady,
    isAdmin,
    canEdit: canEditDoctor(account?.role),
    ...removal,
    save,
    patchDoctor,
  };
}
