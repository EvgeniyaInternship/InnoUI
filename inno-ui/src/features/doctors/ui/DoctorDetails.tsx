import dayjs from 'dayjs';
import type { Doctor } from '@/entities/doctor';
import type { Office } from '@/entities/office';
import type { Specialization } from '@/entities/specialization';
import { recordTitle } from '@/shared/lib/record-title';
import {
  DetailLabel,
  DetailList,
  DetailRow,
  DetailValue,
} from '@/shared/ui/detail-list/detail-list.styles';

const dateFormat = 'DD MMM YYYY';

type DoctorDetailsProps = {
  doctor: Doctor;
  offices: readonly Office[];
  specializations: readonly Specialization[];
};

export function DoctorDetails({
  doctor,
  offices,
  specializations,
}: DoctorDetailsProps) {
  return (
    <DetailList>
      <DetailRow>
        <DetailLabel>Email</DetailLabel>
        <DetailValue>{doctor.email ?? ''}</DetailValue>
      </DetailRow>
      <DetailRow>
        <DetailLabel>Phone number</DetailLabel>
        <DetailValue>{doctor.phoneNumber ?? ''}</DetailValue>
      </DetailRow>
      <DetailRow>
        <DetailLabel>Specialization</DetailLabel>
        <DetailValue>
          {recordTitle(specializations, doctor.specializationId)}
        </DetailValue>
      </DetailRow>
      <DetailRow>
        <DetailLabel>Office</DetailLabel>
        <DetailValue>{recordTitle(offices, doctor.officeId)}</DetailValue>
      </DetailRow>
      <DetailRow>
        <DetailLabel>Birth date</DetailLabel>
        <DetailValue>{dayjs(doctor.birthDate).format(dateFormat)}</DetailValue>
      </DetailRow>
      <DetailRow>
        <DetailLabel>Work start date</DetailLabel>
        <DetailValue>
          {dayjs(doctor.workStartDate).format(dateFormat)}
        </DetailValue>
      </DetailRow>
    </DetailList>
  );
}
