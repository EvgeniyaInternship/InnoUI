import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { loadService } from '@/entities/service';
import type { Service } from '@/entities/service';
import { loadSpecializations } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

export function useServiceRecord(serviceId: string): {
  service: Service | null;
  setService: Dispatch<SetStateAction<Service | null>>;
  specializations: Specialization[];
  serviceError: string | null;
  specializationError: string | null;
  isLoading: boolean;
} {
  const [service, setService] = useState<Service | null>(null);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [specializationError, setSpecializationError] = useState<string | null>(
    null,
  );
  const [loadedServiceId, setLoadedServiceId] = useState<string | null>(null);
  const [trackedServiceId, setTrackedServiceId] = useState(serviceId);
  if (serviceId !== trackedServiceId) {
    setTrackedServiceId(serviceId);
    setService(null);
    setSpecializations([]);
    setServiceError(null);
    setSpecializationError(null);
    setLoadedServiceId(null);
  }
  useEffect(() => {
    let isCurrent = true;
    void loadService(serviceId)
      .then((nextService) => {
        if (isCurrent) {
          setService(nextService);
        }
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setServiceError(
            readLoadError(loadError, 'Could not load this service.'),
          );
        }
      })
      .finally(() => {
        if (isCurrent) {
          setLoadedServiceId(serviceId);
        }
      });
    void loadSpecializations()
      .then((nextSpecializations) => {
        if (isCurrent) {
          setSpecializations(nextSpecializations);
        }
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setSpecializationError(
            readLoadError(loadError, 'Could not load specializations.'),
          );
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [serviceId]);
  return {
    service,
    setService,
    specializations,
    serviceError,
    specializationError,
    isLoading: loadedServiceId !== serviceId,
  };
}
