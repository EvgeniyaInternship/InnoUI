import { useState } from 'react';
import type { FormEvent } from 'react';
import { servicePriceSchema } from '@/entities/service';
import { emptyServiceFilter } from '../api/services';
import type { ServiceFilter } from '../api/services';

export function useServiceFilter() {
  const [draft, setDraft] = useState<ServiceFilter>(emptyServiceFilter);
  const [filter, setFilter] = useState<ServiceFilter>(emptyServiceFilter);
  const [pageNumber, setPageNumber] = useState(0);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [searchCount, setSearchCount] = useState(0);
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
      setPriceError('Price cannot be less than 0.');
      return;
    }
    setPriceError(null);
    setPageNumber(0);
    setFilter({ ...draft });
    setSearchCount((count) => count + 1);
  };
  const clearFilter = (): void => {
    setDraft(emptyServiceFilter);
    setFilter(emptyServiceFilter);
    setPageNumber(0);
    setPriceError(null);
  };
  const repeatFilter = (): void => {
    setPageNumber(0);
    setFilter((current) => ({ ...current }));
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
    pageNumber,
    setPageNumber,
    priceError,
    searchCount,
    applyFilter,
    clearFilter,
    repeatFilter,
    keepPrice,
  };
}
