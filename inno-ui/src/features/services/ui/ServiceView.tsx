import { useEffect, useState } from 'react';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { recordTitle } from '@/shared/lib/record-title';
import { accountRole } from '@/entities/account';
import {
  formatServicePrice,
  loadService,
  loadServicesByTitle,
} from '@/entities/service';
import type { Service } from '@/entities/service';
import { Link } from 'react-router';
import { servicesPath } from '@/shared/config/routes';
import {
  BackButton,
  PageSection as ServicePage,
} from '@/shared/ui/page-section/page-section.styles';
import {
  loadSpecializations,
  SpecializationIcon,
  type Specialization,
} from '@/entities/specialization';
import { loadDoctorNames, loadNamedDoctors } from '../api/services';
import type { NamedDoctor } from '../api/services';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import { ServiceEditor } from './ServiceEditor';
import {
  AppointmentButton,
  Description,
  PriceLine,
  ProviderTable,
  ServiceHeader,
  ServiceTitle,
  SpecialtyLine,
  SpecialtyMark,
  Summary,
} from './Services.styles';

type ServiceViewProps = {
  serviceId: string;
  account: SignedInAccount | null;
};

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

export function ServiceView({ serviceId, account }: ServiceViewProps) {
  const [service, setService] = useState<Service | null>(null);
  const [offers, setOffers] = useState<Service[]>([]);
  const [doctors, setDoctors] = useState<NamedDoctor[]>([]);
  const [editorDoctors, setEditorDoctors] = useState<NamedDoctor[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [doctorError, setDoctorError] = useState<string | null>(null);
  const [specializationError, setSpecializationError] = useState<string | null>(
    null,
  );
  const [offersError, setOffersError] = useState<string | null>(null);
  const [editorDoctorError, setEditorDoctorError] = useState<string | null>(
    null,
  );
  const [doctorLookupAttempt, setDoctorLookupAttempt] = useState(0);
  const [offerQuery, setOfferQuery] = useState<{
    title: string;
    request: number;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loadedServiceId, setLoadedServiceId] = useState<string | null>(null);
  const [trackedServiceId, setTrackedServiceId] = useState(serviceId);
  if (serviceId !== trackedServiceId) {
    setTrackedServiceId(serviceId);
    setService(null);
    setOffers([]);
    setDoctors([]);
    setEditorDoctors([]);
    setSpecializations([]);
    setServiceError(null);
    setDoctorError(null);
    setSpecializationError(null);
    setOffersError(null);
    setEditorDoctorError(null);
    setOfferQuery(null);
    setLoadedServiceId(null);
  }
  const isLoading = loadedServiceId !== serviceId;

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
  }, [serviceId]);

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

  const isAdmin = account?.role === accountRole.admin;

  useEffect(() => {
    if (!isAdmin) {
      return;
    }
    let isCurrent = true;
    void loadNamedDoctors()
      .then((named) => {
        if (!isCurrent) {
          return;
        }
        setEditorDoctors(named.doctors);
        setEditorDoctorError(named.nameError);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) {
          return;
        }
        setEditorDoctors([]);
        setEditorDoctorError(
          readLoadError(loadError, 'Could not load doctors.'),
        );
      });
    return () => {
      isCurrent = false;
    };
  }, [isAdmin, doctorLookupAttempt]);

  const doctor = doctors.find((item) => item.id === service?.doctorId) ?? null;
  const specialization = recordTitle(
    specializations,
    doctor?.specializationId ?? '',
  );

  return (
    <ServicePage>
      <ServiceHeader>
        <BackButton
          component={Link}
          to={servicesPath}
          startIcon={<ArrowBackOutlinedIcon />}
        >
          Back
        </BackButton>
        <ServiceTitle>{service?.title ?? 'Service'}</ServiceTitle>
        <SpecialtyLine>
          <SpecialtyMark aria-hidden="true">
            <SpecializationIcon title={specialization} />
          </SpecialtyMark>
          {specialization.length > 0 ? (
            <Typography color="text.secondary">{specialization}</Typography>
          ) : null}
        </SpecialtyLine>
        {service ? (
          <PriceLine>{formatServicePrice(service.price)}</PriceLine>
        ) : null}
      </ServiceHeader>
      {specializationError ? (
        <Alert severity="error">{specializationError}</Alert>
      ) : null}
      {isLoading ? (
        <Typography color="text.secondary">Loading this service.</Typography>
      ) : null}
      {serviceError ? <Alert severity="error">{serviceError}</Alert> : null}
      {service && isAdmin ? (
        <ServiceEditor
          service={service}
          doctors={editorDoctors}
          doctorError={editorDoctorError}
          onRetryDoctors={() =>
            setDoctorLookupAttempt((current) => current + 1)
          }
          onSaved={(saved) => {
            setService(saved);
            setOffersError(null);
            setOffers((current) =>
              current
                .map((offer) => (offer.id === saved.id ? saved : offer))
                .filter(
                  (offer) =>
                    offer.title.trim().toLowerCase() ===
                    saved.title.trim().toLowerCase(),
                ),
            );
            setOfferQuery((current) => ({
              title: saved.title,
              request: (current?.request ?? 0) + 1,
            }));
          }}
        />
      ) : null}
      {service ? (
        <Summary inactive={!service.isActive}>
          {isAdmin || service.isActive ? null : (
            <Chip label="Unavailable yet" size="small" />
          )}
          {isAdmin ? null : <Description>{service.description}</Description>}
          <Typography variant="h6" component="h2">
            Doctors who provide this service
          </Typography>
          {doctorError ? <Alert severity="error">{doctorError}</Alert> : null}
          {offersError ? <Alert severity="error">{offersError}</Alert> : null}
          <ProviderTable>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Doctor</TableCell>
                  <TableCell>Specialization</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {offers.map((offer) => {
                  const provider = doctors.find(
                    (item) => item.id === offer.doctorId,
                  );
                  const providerSpecialty = recordTitle(
                    specializations,
                    provider?.specializationId ?? '',
                  );
                  return (
                    <TableRow key={offer.id}>
                      <TableCell>
                        {provider?.name ?? (doctorError ? 'Unknown' : 'Doctor')}
                      </TableCell>
                      <TableCell>{providerSpecialty}</TableCell>
                      <TableCell align="right">
                        {formatServicePrice(offer.price)}
                      </TableCell>
                      <TableCell>
                        {offer.isActive ? 'Available' : 'Unavailable yet'}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </ProviderTable>
          <AppointmentButton
            type="button"
            variant="contained"
            onClick={() =>
              setNotice('Creating an appointment is not connected yet.')
            }
          >
            Create an appointment
          </AppointmentButton>
          {notice ? <Alert severity="info">{notice}</Alert> : null}
        </Summary>
      ) : null}
    </ServicePage>
  );
}
