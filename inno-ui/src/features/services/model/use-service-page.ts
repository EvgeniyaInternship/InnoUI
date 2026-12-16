import { useEffect, useRef, useState } from 'react';
import type { Service } from '@/entities/service';
import { loadServices } from '../api/services';
import type { ServiceFilter } from '../api/services';

export function useServicePage(
  filter: ServiceFilter,
  pageNumber: number,
  searchCount: number,
) {
  const [services, setServices] = useState<Service[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const seenSearch = useRef(searchCount);
  const requestKey = JSON.stringify({ filter, pageNumber, searchCount });
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  useEffect(() => {
    let isCurrent = true;
    const refresh = seenSearch.current !== searchCount;
    seenSearch.current = searchCount;
    if (refresh) {
      setError(null);
    }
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
  }, [filter, pageNumber, requestKey, searchCount]);
  return {
    services,
    totalPages,
    error,
    isLoading: loadedKey !== requestKey,
  };
}
