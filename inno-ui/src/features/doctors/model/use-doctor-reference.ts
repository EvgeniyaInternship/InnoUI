import { useEffect, useState } from 'react';
import { loadOffices } from '@/entities/office';
import type { Office } from '@/entities/office';
import { loadSpecializations } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';

export function useDoctorReference() {
  const [offices, setOffices] = useState<Office[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [namesReady, setNamesReady] = useState(false);
  const [referenceAttempt, setReferenceAttempt] = useState(0);
  const retryReference = (): void => {
    setNamesReady(false);
    setReferenceError(null);
    setReferenceAttempt((attempt) => attempt + 1);
  };
  useEffect(() => {
    let isCurrent = true;
    void Promise.all([loadOffices(), loadSpecializations()])
      .then(([nextOffices, nextSpecializations]) => {
        if (!isCurrent) {
          return;
        }
        setOffices(nextOffices);
        setSpecializations(nextSpecializations);
        setNamesReady(true);
        setReferenceError(null);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) {
          return;
        }
        setNamesReady(false);
        setReferenceError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load offices and specializations.',
        );
      });
    return () => {
      isCurrent = false;
    };
  }, [referenceAttempt]);
  return {
    offices,
    specializations,
    referenceError,
    namesReady,
    retryReference,
  };
}
