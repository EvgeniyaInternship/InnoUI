import { useEffect, useState } from 'react';
import { loadOffices } from '@/entities/office';
import type { Office } from '@/entities/office';
import { loadSpecializations } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';
import { loadDoctorServices } from '@/entities/service';
import type { Service } from '@/entities/service';

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

export function useDoctorPractice(doctorRecordId: string | null) {
  const [offices, setOffices] = useState<Office[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [servicesReady, setServicesReady] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [trackedDoctorRecordId, setTrackedDoctorRecordId] = useState<
    string | null
  >(doctorRecordId);
  if (doctorRecordId !== trackedDoctorRecordId) {
    setTrackedDoctorRecordId(doctorRecordId);
    setServices([]);
    setServicesReady(false);
    setLookupError(null);
  }
  useEffect(() => {
    if (doctorRecordId === null) {
      return;
    }
    let isCurrent = true;
    void loadOffices()
      .then((nextOffices) => {
        if (isCurrent) {
          setOffices(nextOffices);
        }
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setLookupError(
            (current) =>
              current ?? readLoadError(loadError, 'Could not load offices.'),
          );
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
          setLookupError(
            (current) =>
              current ??
              readLoadError(loadError, 'Could not load specializations.'),
          );
        }
      });
    void loadDoctorServices(doctorRecordId)
      .then((nextServices) => {
        if (!isCurrent) {
          return;
        }
        setServices(nextServices);
        setServicesReady(true);
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setLookupError(
            (current) =>
              current ?? readLoadError(loadError, 'Could not load services.'),
          );
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [doctorRecordId]);
  return { offices, specializations, services, servicesReady, lookupError };
}
