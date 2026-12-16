import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { accountRole } from '@/entities/account';
import { servicePriceSchema } from '@/entities/service';
import type { Service } from '@/entities/service';
import { loadSpecializations } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import {
  emptyServiceFilter,
  loadNamedDoctors,
  loadServices,
} from '../api/services';
import type { NamedDoctor, ServiceFilter } from '../api/services';

export function useServiceCatalog(account: SignedInAccount | null) {
  const [draft, setDraft] = useState<ServiceFilter>(emptyServiceFilter);
  const [filter, setFilter] = useState<ServiceFilter>(emptyServiceFilter);
  const [pageNumber, setPageNumber] = useState(0);
  const [services, setServices] = useState<Service[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [doctors, setDoctors] = useState<NamedDoctor[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [namesReady, setNamesReady] = useState(false);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [queryVersion, setQueryVersion] = useState(0);
  const refreshOnLoad = useRef(false);
  const requestKey = JSON.stringify({ filter, pageNumber, queryVersion });
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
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
  useEffect(() => {
    let isCurrent = true;
    const refresh = refreshOnLoad.current;
    refreshOnLoad.current = false;
    void loadServices(filter, pageNumber, { refresh })
      .then((page) => {
        if (!isCurrent) {
          return;
        }
        setServices(page.items);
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
            : 'Could not load services.',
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
    const minPrice = Number(draft.minPrice);
    const maxPrice = Number(draft.maxPrice);
    if (
      (draft.minPrice.trim().length > 0 &&
        !servicePriceSchema.safeParse(minPrice).success) ||
      (draft.maxPrice.trim().length > 0 &&
        !servicePriceSchema.safeParse(maxPrice).success)
    ) {
      setError('Price cannot be less than 0.');
      return;
    }
    setError(null);
    refreshOnLoad.current = true;
    setQueryVersion((version) => version + 1);
    setPageNumber(0);
    setFilter({ ...draft });
  };
  const clearFilter = (): void => {
    setDraft(emptyServiceFilter);
    setFilter(emptyServiceFilter);
    setPageNumber(0);
  };
  const keepPrice = (value: string): string => {
    if (value.trim().length === 0) {
      return '';
    }
    const price = Number(value);
    if (!servicePriceSchema.safeParse(price).success) {
      return '';
    }
    return value;
  };
  return {
    draft,
    setDraft,
    filter,
    setFilter,
    services,
    totalPages,
    pageNumber,
    setPageNumber,
    doctors,
    specializations,
    namesReady,
    referenceError,
    error,
    isCreating,
    setIsCreating,
    isLoading: loadedKey !== requestKey,
    isAdmin: account?.role === accountRole.admin,
    applyFilter,
    clearFilter,
    keepPrice,
  };
}
