import { useEffect, useState } from 'react';
import { loadSpecializations } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';
import { loadNamedDoctors } from '../api/services';
import type { NamedDoctor } from '../api/services';

export function useServiceReference() {
  const [doctors, setDoctors] = useState<NamedDoctor[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [namesReady, setNamesReady] = useState(false);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  useEffect(() => {
    let isCurrent = true;
    void Promise.all([loadNamedDoctors(), loadSpecializations()])
      .then(([nextDoctors, nextSpecializations]) => {
        if (!isCurrent) {
          return;
        }
        setDoctors(nextDoctors.doctors);
        setSpecializations(nextSpecializations);
        setNamesReady(true);
        setReferenceError(nextDoctors.nameError);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) {
          return;
        }
        setReferenceError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load doctors and specializations.',
        );
      });
    return () => {
      isCurrent = false;
    };
  }, []);
  return { doctors, specializations, namesReady, referenceError };
}
