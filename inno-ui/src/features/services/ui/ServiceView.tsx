import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { formatServicePrice } from '@/entities/service';
import { SpecializationIcon } from '@/entities/specialization';
import { servicesPath } from '@/shared/config/routes';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import {
  BackButton,
  PageSection as ServicePage,
} from '@/shared/ui/page-section/page-section.styles';
import { useServiceView } from '../model/use-service-view';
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
  const view = useServiceView(serviceId, account);
  const service = view.service;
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
            <SpecializationIcon title={view.specialization} />
          </SpecialtyMark>
          {view.specialization.length > 0 ? (
            <Typography color="text.secondary">
              {view.specialization}
            </Typography>
          ) : null}
        </SpecialtyLine>
        {service ? (
          <PriceLine>{formatServicePrice(service.price)}</PriceLine>
        ) : null}
      </ServiceHeader>
      {view.specializationError ? (
        <Alert severity="error">{view.specializationError}</Alert>
      ) : null}
      {view.isLoading ? (
        <Typography color="text.secondary">Loading this service.</Typography>
      ) : null}
      {view.serviceError ? (
        <Alert severity="error">{view.serviceError}</Alert>
      ) : null}
      {service && view.isAdmin ? (
        <ServiceEditor
          service={service}
          doctors={view.editorDoctors}
          doctorError={view.editorDoctorError}
          onRetryDoctors={() =>
            view.setDoctorLookupAttempt((current) => current + 1)
          }
          onSaved={(saved) => {
            view.setService(saved);
            view.setOffersError(null);
            view.setOffers((current) =>
              current
                .map((offer) => (offer.id === saved.id ? saved : offer))
                .filter(
                  (offer) =>
                    offer.title.trim().toLowerCase() ===
                    saved.title.trim().toLowerCase(),
                ),
            );
            view.setOfferQuery((current) => ({
              title: saved.title,
              request: (current?.request ?? 0) + 1,
            }));
          }}
        />
      ) : null}
      {service ? (
        <ServiceOffers
          service={service}
          offers={view.offers}
          doctors={view.doctors}
          specializations={view.specializations}
          isAdmin={view.isAdmin}
          doctorError={view.doctorError}
          offersError={view.offersError}
          notice={view.notice}
          onAppointment={() =>
            view.setNotice('Creating an appointment is not connected yet.')
          }
        />
      ) : null}
    </ServicePage>
  );
}
