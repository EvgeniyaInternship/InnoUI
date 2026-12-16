import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { loadOffices } from '@/entities/office';
import { loadSpecializations } from '@/entities/specialization';
import type { StaffProfile } from '@/entities/staff';
import { recordTitle } from '@/shared/lib/record-title';
import {
  DetailLabel,
  DetailList,
  DetailRow,
  DetailValue,
} from '@/shared/ui/detail-list/detail-list.styles';
import { formatProfileDate } from '../model/account-profile';
import { ProfileCard } from './AccountProfile.styles';

type StaffProfileCardProps = {
  details: StaffProfile;
};

export function StaffProfileCard({ details }: StaffProfileCardProps) {
  const [officeTitle, setOfficeTitle] = useState('');
  const [specializationTitle, setSpecializationTitle] = useState('');
  const [referenceError, setReferenceError] = useState<string | null>(null);
  useEffect(() => {
    let isCurrent = true;
    void Promise.all([loadOffices(), loadSpecializations()])
      .then(([offices, specializations]) => {
        if (!isCurrent) {
          return;
        }
        setOfficeTitle(recordTitle(offices, details.officeId));
        if (details.specializationId !== null) {
          setSpecializationTitle(
            recordTitle(specializations, details.specializationId),
          );
        }
        setReferenceError(null);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) {
          return;
        }
        setReferenceError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load offices and specializations.',
        );
      });
    return () => {
      isCurrent = false;
    };
  }, [details.officeId, details.specializationId]);
  return (
    <ProfileCard variant="outlined">
      <Typography variant="h6" component="h2">
        Personal information
      </Typography>
      {referenceError ? <Alert severity="error">{referenceError}</Alert> : null}
      <DetailList>
        <DetailRow>
          <DetailLabel>Birth date</DetailLabel>
          <DetailValue>{formatProfileDate(details.birthDate)}</DetailValue>
        </DetailRow>
        <DetailRow>
          <DetailLabel>Work start date</DetailLabel>
          <DetailValue>{formatProfileDate(details.workStartDate)}</DetailValue>
        </DetailRow>
        <DetailRow>
          <DetailLabel>Office</DetailLabel>
          <DetailValue>{officeTitle}</DetailValue>
        </DetailRow>
        {details.specializationId === null ? null : (
          <DetailRow>
            <DetailLabel>Specialization</DetailLabel>
            <DetailValue>{specializationTitle}</DetailValue>
          </DetailRow>
        )}
      </DetailList>
    </ProfileCard>
  );
}
