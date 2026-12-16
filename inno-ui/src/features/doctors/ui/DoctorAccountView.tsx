import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { doctorName } from '@/entities/doctor';
import { doctorsPath } from '@/shared/config/routes';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import {
  BackButton,
  PageHeading as DoctorHeading,
  PageSection as DoctorPage,
  TitleRow as DoctorTitleRow,
} from '@/shared/ui/page-section/page-section.styles';
import { useDoctorAccount } from '../model/use-doctor-account';
import {
  DoctorAvatar,
  DoctorIdentity,
  DoctorMeta,
} from './DoctorCatalog.styles';
import { DeleteDoctorDialog } from './DeleteDoctorDialog';
import { DoctorEditor } from './DoctorEditor';
import { DoctorDetails } from './DoctorDetails';
import { DoctorIdentityFields } from './DoctorIdentityFields';
import { DoctorPracticeFields } from './DoctorPracticeFields';
import { DoctorServices } from './DoctorServices';

type DoctorAccountViewProps = {
  doctorId: string;
  account: SignedInAccount | null;
  isSessionReady: boolean;
};

export function DoctorAccountView({
  doctorId,
  account,
  isSessionReady,
}: DoctorAccountViewProps) {
  const view = useDoctorAccount({ doctorId, account, isSessionReady });
  const doctor = view.doctor;
  return (
    <DoctorPage>
      <DoctorTitleRow>
        <BackButton
          component={Link}
          to={doctorsPath}
          startIcon={<ArrowBackOutlinedIcon />}
        >
          Back
        </BackButton>
        <DoctorIdentity>
          <DoctorAvatar aria-hidden="true">
            <PersonOutlinedIcon />
          </DoctorAvatar>
          <DoctorHeading>
            <Typography variant="h4" component="h1">
              {doctor === null ? 'Doctor' : doctorName(doctor)}
            </Typography>
            <DoctorMeta>Doctor</DoctorMeta>
          </DoctorHeading>
        </DoctorIdentity>
      </DoctorTitleRow>
      {view.isLoading ? (
        <Typography color="text.secondary">Loading this doctor.</Typography>
      ) : null}
      {view.error ? <Alert severity="error">{view.error}</Alert> : null}
      {view.lookupError ? (
        <Alert severity="error">{view.lookupError}</Alert>
      ) : null}
      {doctor ? (
        <>
          {view.canEdit ? (
            <DoctorEditor
              isAdmin={view.isAdmin}
              isSaving={view.isSaving}
              isDeleting={view.isDeleting}
              message={view.message}
              onSave={view.save}
              onDelete={() => {
                view.setDeleteError(null);
                view.setIsDeleteOpen(true);
              }}
            >
              <DoctorIdentityFields
                doctor={doctor}
                isAdmin={view.isAdmin}
                onPatch={view.patchDoctor}
              />
              <DoctorPracticeFields
                doctor={doctor}
                offices={view.offices}
                specializations={view.specializations}
                onPatch={view.patchDoctor}
              />
            </DoctorEditor>
          ) : (
            <DoctorDetails
              doctor={doctor}
              offices={view.offices}
              specializations={view.specializations}
            />
          )}
          <DoctorServices
            services={view.services}
            servicesReady={view.servicesReady}
          />
          <DeleteDoctorDialog
            open={view.isDeleteOpen}
            isDeleting={view.isDeleting}
            accountRemains={view.accountLeftId !== null}
            error={view.deleteError}
            onClose={() => view.setIsDeleteOpen(false)}
            onConfirm={view.confirmDelete}
          />
        </>
      ) : null}
    </DoctorPage>
  );
}
