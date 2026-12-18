import { useEffect, useState } from 'react';
import { loadDoctors } from '@/entities/doctor';
import type { Doctor } from '@/entities/doctor';
import { doctorPageSize } from './doctor';
import type { DoctorFilter } from './doctor';

export function useDoctorPage(filter: DoctorFilter, pageNumber: number) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const requestKey = JSON.stringify({ filter, pageNumber });
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  useEffect(() => {
    let isCurrent = true;
    void loadDoctors(filter, pageNumber, doctorPageSize)
      .then((page) => {
        if (!isCurrent) {
          return;
        }
        setDoctors(page.items);
        setTotalPages(page.totalPages);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) {
          return;
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load doctors.',
        );
      })
      .finally(() => {
        if (isCurrent) {
          setLoadedKey(requestKey);
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [filter, pageNumber, requestKey]);
  return {
    doctors,
    totalPages,
    error,
    isLoading: loadedKey !== requestKey,
  };
}
