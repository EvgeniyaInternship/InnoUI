import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { accountRole } from '@/entities/account';
import { doctorName } from '@/entities/doctor';
import { doctorsPath } from '@/shared/config/routes';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import {
  BackButton,
  PageHeading as DoctorHeading,
  PageSection as DoctorPage,
  TitleRow as DoctorTitleRow,
} from '@/shared/ui/page-section/page-section.styles';
import { canEditDoctor } from '../model/doctor';
import { useDoctorPractice } from '../model/use-doctor-practice';
import { useDoctorRecord } from '../model/use-doctor-record';
import { useDoctorRemoval } from '../model/use-doctor-removal';
import { useDoctorSave } from '../model/use-doctor-save';
import {
  DoctorAvatar,
  DoctorIdentity,
  DoctorMeta,
} from './DoctorCatalog.styles';
import { DeleteDoctorDialog } from './DeleteDoctorDialog';
import { DoctorDetails } from './DoctorDetails';
import { DoctorEditor } from './DoctorEditor';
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
  const record = useDoctorRecord({ doctorId, account, isSessionReady });
  const practice = useDoctorPractice(record.doctor?.id ?? null);
  const removal = useDoctorRemoval(record.doctor);
  const isAdmin = account?.role === accountRole.admin;
  const save = useDoctorSave(record.doctor, isAdmin, record.setDoctor);
  const doctor = record.doctor;
  const canEdit = canEditDoctor(account?.role);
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
      {record.isLoading ? (
        <Typography color="text.secondary">Loading this doctor.</Typography>
      ) : null}
      {record.error ? <Alert severity="error">{record.error}</Alert> : null}
      {save.error ? <Alert severity="error">{save.error}</Alert> : null}
      {practice.lookupError ? (
        <Alert severity="error">{practice.lookupError}</Alert>
      ) : null}
      {doctor ? (
        <>
          {canEdit ? (
            <DoctorEditor
              isAdmin={isAdmin}
              isSaving={save.isSaving}
              isDeleting={removal.isDeleting}
              message={save.message}
              onSave={save.save}
              onDelete={() => {
                removal.setDeleteError(null);
                removal.setIsDeleteOpen(true);
              }}
            >
              <DoctorIdentityFields
                doctor={doctor}
                isAdmin={isAdmin}
                onPatch={save.patchDoctor}
              />
              <DoctorPracticeFields
                doctor={doctor}
                offices={practice.offices}
                specializations={practice.specializations}
                onPatch={save.patchDoctor}
              />
            </DoctorEditor>
          ) : (
            <DoctorDetails
              doctor={doctor}
              offices={practice.offices}
              specializations={practice.specializations}
            />
          )}
          <DoctorServices
            services={practice.services}
            servicesReady={practice.servicesReady}
            canBook={account?.role === accountRole.patient}
          />
          <DeleteDoctorDialog
            open={removal.isDeleteOpen}
            isDeleting={removal.isDeleting}
            accountRemains={removal.accountLeftId !== null}
            error={removal.deleteError}
            onClose={() => removal.setIsDeleteOpen(false)}
            onConfirm={removal.confirmDelete}
          />
        </>
      ) : null}
    </DoctorPage>
  );
}
