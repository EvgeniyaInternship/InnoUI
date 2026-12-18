import { useEffect, useState } from 'react';
import { loadServicesByTitle } from '@/entities/service';
import type { Service } from '@/entities/service';
import { loadDoctorNames } from '../api/services';
import type { NamedDoctor } from '../api/services';

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

export function useServiceOffers(serviceId: string) {
  const [offers, setOffers] = useState<Service[]>([]);
  const [doctors, setDoctors] = useState<NamedDoctor[]>([]);
  const [doctorError, setDoctorError] = useState<string | null>(null);
  const [offersError, setOffersError] = useState<string | null>(null);
  const [offerQuery, setOfferQuery] = useState<{
    title: string;
    request: number;
  } | null>(null);
  const [trackedServiceId, setTrackedServiceId] = useState(serviceId);
  if (serviceId !== trackedServiceId) {
    setTrackedServiceId(serviceId);
    setOffers([]);
    setDoctors([]);
    setDoctorError(null);
    setOffersError(null);
    setOfferQuery(null);
  }
  useEffect(() => {
    if (offerQuery === null) {
      return;
    }
    let isCurrent = true;
    const title = offerQuery.title;
    void loadServicesByTitle(title)
      .then((sameTitle) => {
        if (!isCurrent) {
          return;
        }
        setOffers((current) => {
          if (sameTitle.length > 0) {
            return sameTitle;
          }
          return current.filter(
            (offer) =>
              offer.title.trim().toLowerCase() === title.trim().toLowerCase(),
          );
        });
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setOffersError(readLoadError(loadError, 'Could not load services.'));
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [offerQuery]);
  const offerDoctorIds = offers.map((offer) => offer.doctorId).join('\n');
  useEffect(() => {
    if (offerDoctorIds.length === 0) {
      return;
    }
    let isCurrent = true;
    void loadDoctorNames(offerDoctorIds.split('\n'))
      .then((named) => {
        if (!isCurrent) {
          return;
        }
        setDoctors(named.doctors);
        setDoctorError(named.nameError);
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setDoctorError(readLoadError(loadError, 'Could not load doctors.'));
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [offerDoctorIds]);
  return {
    offers,
    setOffers,
    doctors,
    doctorError,
    offersError,
    setOffersError,
    setOfferQuery,
  };
}
