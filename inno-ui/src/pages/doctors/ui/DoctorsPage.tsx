import { useParams } from 'react-router';
import { DoctorCatalog } from '@/features/doctors/ui/DoctorCatalog';
import { DoctorAccountView } from '@/features/doctors/ui/DoctorAccountView';
import { useClinicSession } from '@/shared/session/clinic-session';

export function DoctorsPage() {
  const { doctorId } = useParams();
  const { account, isSessionReady } = useClinicSession();
  if (doctorId !== undefined) {
    return (
      <DoctorAccountView
        key={doctorId}
        doctorId={doctorId}
        account={account}
        isSessionReady={isSessionReady}
      />
    );
  }
  return <DoctorCatalog account={account} />;
}
