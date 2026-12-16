import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { formatServicePrice } from '@/entities/service';
import type { Service } from '@/entities/service';
import { ServiceSection, ServiceTableWrap } from './DoctorCatalog.styles';

type DoctorServicesProps = {
  services: readonly Service[];
  servicesReady: boolean;
};

export function DoctorServices({
  services,
  servicesReady,
}: DoctorServicesProps) {
  return (
    <ServiceSection>
      <Typography variant="h6" component="h2">
        Services
      </Typography>
      {servicesReady && services.length === 0 ? (
        <Typography color="text.secondary">
          This doctor has no services yet.
        </Typography>
      ) : (
        <ServiceTableWrap>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Service</TableCell>
                <TableCell>Description</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {services.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>{service.title}</TableCell>
                  <TableCell>{service.description}</TableCell>
                  <TableCell align="right">
                    {formatServicePrice(service.price)}
                  </TableCell>
                  <TableCell>
                    {service.isActive ? 'Active' : 'Inactive'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ServiceTableWrap>
      )}
    </ServiceSection>
  );
}
