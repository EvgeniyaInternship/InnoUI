import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { loadDoctor } from '@/entities/doctor';
import type { Doctor } from '@/entities/doctor';
import { authLoginUrl } from '@/shared/config/auth';
import type { SignedInAccount } from '@/shared/session/signed-in-account';

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

type UseDoctorRecordArgs = {
  doctorId: string;
  account: SignedInAccount | null;
  isSessionReady: boolean;
};

export function useDoctorRecord({
  doctorId,
  account,
  isSessionReady,
}: UseDoctorRecordArgs): {
  doctor: Doctor | null;
  setDoctor: Dispatch<SetStateAction<Doctor | null>>;
  error: string | null;
  isLoading: boolean;
} {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadedDoctorId, setLoadedDoctorId] = useState<string | null>(null);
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
  return {
    doctor,
    setDoctor,
    error,
    isLoading:
      !isSessionReady || account === null || loadedDoctorId !== doctorId,
  };
}
