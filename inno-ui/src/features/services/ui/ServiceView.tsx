import { useState } from 'react';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { accountRole } from '@/entities/account';
import { formatServicePrice } from '@/entities/service';
import { SpecializationIcon } from '@/entities/specialization';
import { servicesPath } from '@/shared/config/routes';
import { recordTitle } from '@/shared/lib/record-title';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import {
  BackButton,
  PageSection as ServicePage,
} from '@/shared/ui/page-section/page-section.styles';
import { useEditorDoctors } from '../model/use-editor-doctors';
import { useServiceOffers } from '../model/use-service-offers';
import { useServiceRecord } from '../model/use-service-record';
import { ServiceEditor } from './ServiceEditor';
import { ServiceOffers } from './ServiceOffers';
import {
  PriceLine,
  ServiceHeader,
  ServiceTitle,
  SpecialtyLine,
  SpecialtyMark,
} from './Services.styles';

type ServiceViewProps = {
  serviceId: string;
  account: SignedInAccount | null;
};

export function ServiceView({ serviceId, account }: ServiceViewProps) {
  const record = useServiceRecord(serviceId);
  const offers = useServiceOffers(serviceId);
  const isAdmin = account?.role === accountRole.admin;
  const editor = useEditorDoctors(serviceId, isAdmin);
  const [notice, setNotice] = useState<string | null>(null);
  const [seededId, setSeededId] = useState<string | null>(null);
  const service = record.service;
  if (service !== null && service.id !== seededId) {
    setSeededId(service.id);
    offers.setOffers([service]);
    offers.setOfferQuery({ title: service.title, request: 0 });
  }
  const provider =
    offers.doctors.find((item) => item.id === service?.doctorId) ?? null;
  const specialization = recordTitle(
    record.specializations,
    provider?.specializationId ?? '',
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
      {record.specializationError ? (
        <Alert severity="error">{record.specializationError}</Alert>
      ) : null}
      {record.isLoading ? (
        <Typography color="text.secondary">Loading this service.</Typography>
      ) : null}
      {record.serviceError ? (
        <Alert severity="error">{record.serviceError}</Alert>
      ) : null}
      {service && isAdmin ? (
        <ServiceEditor
          service={service}
          doctors={editor.editorDoctors}
          doctorError={editor.editorDoctorError}
          onRetryDoctors={() =>
            editor.setDoctorLookupAttempt((current) => current + 1)
          }
          onSaved={(saved) => {
            record.setService(saved);
            offers.setOffersError(null);
            offers.setOffers((current) =>
              current
                .map((offer) => (offer.id === saved.id ? saved : offer))
                .filter(
                  (offer) =>
                    offer.title.trim().toLowerCase() ===
                    saved.title.trim().toLowerCase(),
                ),
            );
            offers.setOfferQuery((current) => ({
              title: saved.title,
              request: (current?.request ?? 0) + 1,
            }));
          }}
        />
      ) : null}
      {service ? (
        <ServiceOffers
          service={service}
          offers={offers.offers}
          doctors={offers.doctors}
          specializations={record.specializations}
          isAdmin={isAdmin}
          doctorError={offers.doctorError}
          offersError={offers.offersError}
          notice={notice}
          onAppointment={() =>
            setNotice('Creating an appointment is not connected yet.')
          }
        />
      ) : null}
    </ServicePage>
  );
}
