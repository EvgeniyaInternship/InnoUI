import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import { doctorName } from '@/entities/doctor';
import type { Doctor } from '@/entities/doctor';
import { SpecializationIcon } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';
import { authLoginUrl } from '@/shared/config/auth';
import { doctorAccountPath } from '@/shared/config/routes';
import { recordTitle } from '@/shared/lib/record-title';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import {
  DoctorAvatar,
  DoctorCard,
  DoctorGrid,
  DoctorIdentity,
  DoctorMeta,
} from './DoctorCatalog.styles';

type DoctorCatalogListProps = {
  doctors: readonly Doctor[];
  account: SignedInAccount | null;
  isLoading: boolean;
  namesReady: boolean;
  specializations: readonly Specialization[];
};

export function DoctorCatalogList({
  doctors,
  account,
  isLoading,
  namesReady,
  specializations,
}: DoctorCatalogListProps) {
  const navigate = useNavigate();
  return (
    <DoctorGrid busy={isLoading && doctors.length > 0}>
      {doctors.map((doctor) => {
        const specialization = namesReady
          ? recordTitle(specializations, doctor.specializationId)
          : '';
        return (
          <DoctorCard
            key={doctor.id}
            onClick={() => {
              if (account === null) {
                window.location.assign(authLoginUrl);
                return;
              }
              void navigate(doctorAccountPath(doctor.id));
            }}
          >
            <DoctorIdentity>
              <DoctorAvatar aria-hidden="true">
                <SpecializationIcon title={specialization} />
              </DoctorAvatar>
              <span>
                <Typography component="span" variant="h6">
                  {doctorName(doctor)}
                </Typography>
                <DoctorMeta>{specialization}</DoctorMeta>
                <DoctorMeta>
                  {dayjs(doctor.workStartDate).format('DD MMM YYYY')}
                </DoctorMeta>
              </span>
            </DoctorIdentity>
          </DoctorCard>
        );
      })}
    </DoctorGrid>
  );
}
