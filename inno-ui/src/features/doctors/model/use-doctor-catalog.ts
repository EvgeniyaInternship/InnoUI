import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { accountRole } from '@/entities/account';
import { loadDoctors } from '@/entities/doctor';
import type { Doctor } from '@/entities/doctor';
import { loadOffices } from '@/entities/office';
import type { Office } from '@/entities/office';
import { loadSpecializations } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import { doctorPageSize, emptyDoctorFilter } from './doctor';
import type { DoctorFilter } from './doctor';

export function useDoctorCatalog(account: SignedInAccount | null) {
  const [draft, setDraft] = useState<DoctorFilter>(emptyDoctorFilter);
  const [filter, setFilter] = useState<DoctorFilter>(emptyDoctorFilter);
  const [pageNumber, setPageNumber] = useState(0);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const requestKey = JSON.stringify({ filter, pageNumber });
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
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
  const applyFilter = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setPageNumber(0);
    setFilter(draft);
  };
  const clearFilter = (): void => {
    setDraft(emptyDoctorFilter);
    setFilter(emptyDoctorFilter);
    setPageNumber(0);
  };
  return {
    draft,
    setDraft,
    doctors,
    totalPages,
    pageNumber,
    setPageNumber,
    error,
    isLoading: loadedKey !== requestKey,
    isCreating,
    setIsCreating,
    offices,
    specializations,
    referenceError,
    namesReady,
    isAdmin: account?.role === accountRole.admin,
    retryReference,
    applyFilter,
    clearFilter,
    filter,
    setFilter,
  };
}
