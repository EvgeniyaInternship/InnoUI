import { Link } from 'react-router';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { formatServicePrice } from '@/entities/service';
import type { Service } from '@/entities/service';
import type { Specialization } from '@/entities/specialization';
import { recordTitle } from '@/shared/lib/record-title';
import type { NamedDoctor } from '../api/services';
import { Description, ProviderTable, Summary } from './Services.styles';

type ServiceOffersProps = {
  service: Service;
  offers: readonly Service[];
  doctors: readonly NamedDoctor[];
  specializations: readonly Specialization[];
  isAdmin: boolean;
  doctorError: string | null;
  offersError: string | null;
  canBook: boolean;
};

export function ServiceOffers({
  service,
  offers,
  doctors,
  specializations,
  isAdmin,
  doctorError,
  offersError,
  canBook,
}: ServiceOffersProps) {
  return (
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
              {canBook && <TableCell />}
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
                  {canBook && (
                    <TableCell>
                      <Button
                        component={Link}
                        to={`/appointments/book/${offer.id}`}
                        disabled={!offer.isActive}
                        variant="outlined"
                        size="small"
                      >
                        Create appointment
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </ProviderTable>
    </Summary>
  );
}
