import { useState } from 'react';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { Link } from 'react-router';
import { accountRoleLabel } from '@/entities/account';
import type { Account } from '@/entities/account';
import type { Patient } from '@/entities/patient';
import type { StaffProfile } from '@/entities/staff';
import { homePath } from '@/shared/config/routes';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import {
  BackButton,
  PageHeading as ProfileHeading,
  PageSection as ProfilePage,
  TitleRow as ProfileTitleRow,
} from '@/shared/ui/page-section/page-section.styles';
import { emptyPersonalMessage } from '../model/account-profile';
import { AccountForm } from './AccountForm';
import {
  DangerZone,
  IdentityCard,
  IdentityCopy,
  PhotoCaption,
  PhotoFrame,
  ProfileLead,
} from './AccountProfile.styles';
import { DeleteAccountButton } from './DeleteAccountButton';
import { PatientForm } from './PatientForm';
import { StaffProfileCard } from './StaffProfileCard';

type AccountProfileProps = {
  account: Account;
  patient: Patient | null;
  staff: StaffProfile | null;
  personalError: string | null;
  onAccountUpdated: (account: SignedInAccount) => void;
  onDeleted: () => void;
};

export function AccountProfile({
  account,
  patient,
  staff,
  personalError,
  onAccountUpdated,
  onDeleted,
}: AccountProfileProps) {
  const [displayAccount, setDisplayAccount] = useState(account);
  const createdOn = dayjs(displayAccount.createdAt);
  const createdLabel = createdOn.isValid()
    ? createdOn.format('DD MMM YYYY')
    : '';
  const handleAccountUpdated = (nextAccount: SignedInAccount): void => {
    setDisplayAccount((current) => ({
      ...current,
      firstName: nextAccount.firstName,
      lastName: nextAccount.lastName,
      middleName: nextAccount.middleName ?? '',
    }));
    onAccountUpdated(nextAccount);
  };
  return (
    <ProfilePage>
      <ProfileTitleRow>
        <BackButton
          component={Link}
          to={homePath}
          startIcon={<ArrowBackOutlinedIcon />}
        >
          Back
        </BackButton>
        <ProfileHeading>
          <Typography variant="h4" component="h1">
            Your profile
          </Typography>
          <ProfileLead>
            Account details, personal information, and the profile photo.
          </ProfileLead>
        </ProfileHeading>
      </ProfileTitleRow>
      <IdentityCard variant="outlined">
        <PhotoFrame aria-hidden="true">
          <PersonOutlinedIcon />
        </PhotoFrame>
        <IdentityCopy>
          <Typography variant="h6" component="p">
            {displayAccount.firstName} {displayAccount.lastName}
          </Typography>
          <PhotoCaption>Profile photo</PhotoCaption>
          <Typography variant="body2" color="text.secondary">
            {accountRoleLabel(displayAccount.role)}
            {createdLabel.length > 0 ? ` · Member since ${createdLabel}` : ''}
          </Typography>
        </IdentityCopy>
      </IdentityCard>
      <AccountForm account={account} onAccountUpdated={handleAccountUpdated} />
      {patient ? <PatientForm patient={patient} /> : null}
      {staff ? <StaffProfileCard details={staff} /> : null}
      {patient === null && staff === null ? (
        <Alert severity={personalError ? 'error' : 'info'}>
          {personalError ?? emptyPersonalMessage(account.role)}
        </Alert>
      ) : null}
      <DangerZone>
        <DeleteAccountButton accountId={account.id} onDeleted={onDeleted} />
      </DangerZone>
    </ProfilePage>
  );
}
