import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { formatServicePrice } from '@/entities/service';
import type { Service } from '@/entities/service';
import { SpecializationIcon } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';
import { servicePath } from '@/shared/config/routes';
import { recordTitle } from '@/shared/lib/record-title';
import type { NamedDoctor } from '../api/services';
import {
  CardDescription,
  CardFooter,
  NameRow,
  ServiceCard,
  ServiceGrid,
  ServiceMeta,
  SpecialtyMark,
} from './Services.styles';

type ServiceCatalogListProps = {
  services: readonly Service[];
  doctors: readonly NamedDoctor[];
  specializations: readonly Specialization[];
  namesReady: boolean;
  isLoading: boolean;
};

export function ServiceCatalogList({
  services,
  doctors,
  specializations,
  namesReady,
  isLoading,
}: ServiceCatalogListProps) {
  return (
    <ServiceGrid busy={isLoading && services.length > 0}>
      {services.map((service) => {
        const doctor = doctors.find((item) => item.id === service.doctorId);
        const specialization = namesReady
          ? recordTitle(specializations, doctor?.specializationId ?? '')
          : '';
        return (
          <ServiceCard
            key={service.id}
            unavailable={!service.isActive}
            component={Link}
            to={servicePath(service.id)}
          >
            <NameRow>
              <SpecialtyMark aria-hidden="true">
                <SpecializationIcon title={specialization} />
              </SpecialtyMark>
              <Typography component="span" variant="h6">
                {service.title}
              </Typography>
            </NameRow>
            <CardDescription>{service.description}</CardDescription>
            <CardFooter>
              {service.isActive ? (
                <span />
              ) : (
                <Chip label="Unavailable yet" size="small" />
              )}
              <ServiceMeta>{formatServicePrice(service.price)}</ServiceMeta>
            </CardFooter>
          </ServiceCard>
        );
      })}
    </ServiceGrid>
  );
}
