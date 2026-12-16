import { useEffect, useState } from 'react';
import { accountRole } from '@/entities/account';
import { loadService } from '@/entities/service';
import type { Service } from '@/entities/service';
import { loadSpecializations } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';
import { recordTitle } from '@/shared/lib/record-title';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import { useEditorDoctors } from './use-editor-doctors';
import { useServiceOffers } from './use-service-offers';

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

export function useServiceView(
  serviceId: string,
  account: SignedInAccount | null,
) {
  const [service, setService] = useState<Service | null>(null);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [specializationError, setSpecializationError] = useState<string | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [loadedServiceId, setLoadedServiceId] = useState<string | null>(null);
  const [trackedServiceId, setTrackedServiceId] = useState(serviceId);
  const {
    offers,
    setOffers,
    doctors,
    doctorError,
    offersError,
    setOffersError,
    setOfferQuery,
  } = useServiceOffers(serviceId);
  const isAdmin = account?.role === accountRole.admin;
  const editor = useEditorDoctors(serviceId, isAdmin);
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
        if (!isCurrent) {
          return;
        }
        setService(nextService);
        setOffers([nextService]);
        setOfferQuery({ title: nextService.title, request: 0 });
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
  }, [serviceId, setOfferQuery, setOffers]);
  const doctor = doctors.find((item) => item.id === service?.doctorId) ?? null;
  const specialization = recordTitle(
    specializations,
    doctor?.specializationId ?? '',
  );
  return {
    service,
    setService,
    offers,
    setOffers,
    doctors,
    editorDoctors: editor.editorDoctors,
    specializations,
    serviceError,
    doctorError,
    specializationError,
    offersError,
    setOffersError,
    editorDoctorError: editor.editorDoctorError,
    setDoctorLookupAttempt: editor.setDoctorLookupAttempt,
    setOfferQuery,
    notice,
    setNotice,
    isLoading: loadedServiceId !== serviceId,
    isAdmin,
    specialization,
  };
}
