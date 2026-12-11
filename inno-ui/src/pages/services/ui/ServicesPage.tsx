import { useParams } from 'react-router';
import { ServiceCatalog } from '@/features/services/ui/ServiceCatalog';
import { ServiceView } from '@/features/services/ui/ServiceView';
import { useClinicSession } from '@/shared/session/clinic-session';

export function ServicesPage() {
  const { serviceId } = useParams();
  const { account } = useClinicSession();
  if (serviceId !== undefined) {
    return (
      <ServiceView key={serviceId} serviceId={serviceId} account={account} />
    );
  }
  return <ServiceCatalog account={account} />;
}
