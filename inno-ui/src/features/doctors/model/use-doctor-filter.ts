import { useState } from 'react';
import type { FormEvent } from 'react';
import { emptyDoctorFilter } from './doctor';
import type { DoctorFilter } from './doctor';

export function useDoctorFilter() {
  const [draft, setDraft] = useState<DoctorFilter>(emptyDoctorFilter);
  const [filter, setFilter] = useState<DoctorFilter>(emptyDoctorFilter);
  const [pageNumber, setPageNumber] = useState(0);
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
  const repeatFilter = (): void => {
    setPageNumber(0);
    setFilter((current) => ({ ...current }));
  };
  return {
    draft,
    setDraft,
    filter,
    pageNumber,
    setPageNumber,
    applyFilter,
    clearFilter,
    repeatFilter,
  };
}
