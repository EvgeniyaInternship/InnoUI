import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import MedicalServicesOutlinedIcon from '@mui/icons-material/MedicalServicesOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { FieldIcon } from '@/shared/ui/form-grid/FieldIcon';
import { IconField } from '@/shared/ui/form-grid/IconField';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { todayDateInputValue } from '@/shared/lib/iso-date';
import { recordTitle } from '@/shared/lib/record-title';
import { guidSchema } from '@/shared/lib/validation';
import { DateField } from '@/shared/ui/date-field/DateField';
import { Link, useNavigate } from 'react-router';
import { authLoginUrl } from '@/shared/config/auth';
import { doctorsPath } from '@/shared/config/routes';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import { accountRole } from '@/entities/account';
import {
  deleteDoctor,
  deleteDoctorAccount,
  doctorName,
  DoctorRemovedAccountRemainsError,
  hasPastDoctorDates,
  loadDoctor,
  updateDoctor,
} from '@/entities/doctor';
import type { Doctor } from '@/entities/doctor';
import { loadOffices } from '@/entities/office';
import type { Office } from '@/entities/office';
import { formatServicePrice, loadDoctorServices } from '@/entities/service';
import type { Service } from '@/entities/service';
import { loadSpecializations } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';
import { canEditDoctor } from '../model/doctor';
import {
  DetailLabel,
  DetailList,
  DetailRow,
  DetailValue,
} from '@/shared/ui/detail-list/detail-list.styles';
import { FieldGroup } from '@/shared/ui/editor-fields/FieldGroup';
import {
  EditorActions,
  FieldGroups,
  FormSubmit,
  PageEditor,
  WideControl,
} from '@/shared/ui/editor-fields/editor-fields.styles';
import {
  BackButton,
  PageHeading as DoctorHeading,
  PageSection as DoctorPage,
  TitleRow as DoctorTitleRow,
} from '@/shared/ui/page-section/page-section.styles';
import {
  DoctorAvatar,
  DoctorIdentity,
  DoctorMeta,
  ServiceSection,
  ServiceTableWrap,
} from './DoctorCatalog.styles';

type DoctorAccountViewProps = {
  doctorId: string;
  account: SignedInAccount | null;
  isSessionReady: boolean;
};

const dateFormat = 'DD MMM YYYY';

function readLoadError(loadError: unknown, fallback: string): string {
  return loadError instanceof Error ? loadError.message : fallback;
}

function deleteActionLabel(
  isDeleting: boolean,
  accountRemains: boolean,
): string {
  if (accountRemains) {
    return isDeleting ? 'Deleting account' : 'Delete account';
  }
  return isDeleting ? 'Deleting doctor' : 'Delete doctor';
}

export function DoctorAccountView({
  doctorId,
  account,
  isSessionReady,
}: DoctorAccountViewProps) {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loadedDoctorId, setLoadedDoctorId] = useState<string | null>(null);
  const isLoading =
    !isSessionReady || account === null || loadedDoctorId !== doctorId;
  const [isSaving, setIsSaving] = useState(false);
  const [offices, setOffices] = useState<Office[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [servicesReady, setServicesReady] = useState(false);

  useEffect(() => {
    if (!isSessionReady) {
      return;
    }
    if (account === null) {
      window.location.assign(authLoginUrl);
      return;
    }
    let isCurrent = true;
    void loadDoctor(doctorId)
      .then((nextDoctor) => {
        if (isCurrent) {
          setDoctor(nextDoctor);
        }
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Could not load this doctor.',
          );
        }
      })
      .finally(() => {
        if (isCurrent) {
          setLoadedDoctorId(doctorId);
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [account, doctorId, isSessionReady]);

  const doctorRecordId = doctor?.id ?? null;
  const [trackedDoctorRecordId, setTrackedDoctorRecordId] = useState<
    string | null
  >(doctorRecordId);
  if (doctorRecordId !== trackedDoctorRecordId) {
    setTrackedDoctorRecordId(doctorRecordId);
    setServices([]);
    setServicesReady(false);
    setLookupError(null);
  }

  useEffect(() => {
    if (doctorRecordId === null) {
      return;
    }
    let isCurrent = true;
    void loadOffices()
      .then((nextOffices) => {
        if (isCurrent) {
          setOffices(nextOffices);
        }
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setLookupError(
            (current) =>
              current ?? readLoadError(loadError, 'Could not load offices.'),
          );
        }
      });
    void loadSpecializations()
      .then((nextSpecializations) => {
        if (isCurrent) {
          setSpecializations(nextSpecializations);
        }
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setLookupError(
            (current) =>
              current ??
              readLoadError(loadError, 'Could not load specializations.'),
          );
        }
      });
    void loadDoctorServices(doctorRecordId)
      .then((nextServices) => {
        if (!isCurrent) {
          return;
        }
        setServices(nextServices);
        setServicesReady(true);
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setLookupError(
            (current) =>
              current ?? readLoadError(loadError, 'Could not load services.'),
          );
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [doctorRecordId]);

  const navigate = useNavigate();
  const isAdmin = account?.role === accountRole.admin;
  const canEdit = canEditDoctor(account?.role);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [accountLeftId, setAccountLeftId] = useState<string | null>(null);

  const save = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (doctor === null) {
      return;
    }
    if (
      !guidSchema.safeParse(doctor.officeId).success ||
      !guidSchema.safeParse(doctor.specializationId).success
    ) {
      setError('Office and specialization must be identifiers.');
      return;
    }
    if (!hasPastDoctorDates(doctor.birthDate, doctor.workStartDate)) {
      setError(
        'Birth date and work start date must be real dates in the past.',
      );
      return;
    }
    setIsSaving(true);
    setError(null);
    setMessage(null);
    void updateDoctor(doctor, isAdmin)
      .then(() => {
        setMessage('Doctor updated.');
      })
      .catch((saveError: unknown) => {
        setMessage(null);
        setError(
          saveError instanceof Error
            ? saveError.message
            : 'Could not update this doctor.',
        );
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  const confirmDelete = (): void => {
    if (doctor === null) {
      return;
    }
    setIsDeleting(true);
    setDeleteError(null);
    const removal =
      accountLeftId === null
        ? deleteDoctor(doctor)
        : deleteDoctorAccount(accountLeftId);
    void removal
      .then(() => {
        void navigate(doctorsPath);
      })
      .catch((removeError: unknown) => {
        if (removeError instanceof DoctorRemovedAccountRemainsError) {
          setAccountLeftId(removeError.accountId);
        }
        setDeleteError(
          removeError instanceof Error
            ? removeError.message
            : 'Could not delete this doctor.',
        );
      })
      .finally(() => {
        setIsDeleting(false);
      });
  };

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
      {isLoading ? (
        <Typography color="text.secondary">Loading this doctor.</Typography>
      ) : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      {lookupError ? <Alert severity="error">{lookupError}</Alert> : null}
      {doctor ? (
        <>
          {canEdit ? (
            <PageEditor onSubmit={save}>
              <FieldGroups>
                {isAdmin ? (
                  <FieldGroup title="Name">
                    <IconField
                      icon={PersonOutlinedIcon}
                      label="First name"
                      size="small"
                      value={doctor.firstName}
                      onChange={(event) =>
                        setDoctor((current) =>
                          current === null
                            ? current
                            : { ...current, firstName: event.target.value },
                        )
                      }
                      fullWidth
                    />
                    <IconField
                      icon={AccountCircleOutlinedIcon}
                      label="Middle name"
                      size="small"
                      value={doctor.middleName ?? ''}
                      onChange={(event) =>
                        setDoctor((current) =>
                          current === null
                            ? current
                            : { ...current, middleName: event.target.value },
                        )
                      }
                      fullWidth
                    />
                    <WideControl>
                      <IconField
                        icon={BadgeOutlinedIcon}
                        label="Last name"
                        size="small"
                        value={doctor.lastName}
                        onChange={(event) =>
                          setDoctor((current) =>
                            current === null
                              ? current
                              : { ...current, lastName: event.target.value },
                          )
                        }
                        fullWidth
                      />
                    </WideControl>
                  </FieldGroup>
                ) : null}
                <FieldGroup title="Contact">
                  <IconField
                    icon={EmailOutlinedIcon}
                    label="Email"
                    size="small"
                    value={doctor.email ?? ''}
                    onChange={(event) =>
                      setDoctor((current) =>
                        current === null
                          ? current
                          : { ...current, email: event.target.value },
                      )
                    }
                    fullWidth
                    disabled={!isAdmin}
                  />
                  <IconField
                    icon={PhoneOutlinedIcon}
                    label="Phone number"
                    size="small"
                    value={doctor.phoneNumber ?? ''}
                    onChange={(event) =>
                      setDoctor((current) =>
                        current === null
                          ? current
                          : { ...current, phoneNumber: event.target.value },
                      )
                    }
                    fullWidth
                    disabled={!isAdmin}
                  />
                  {isAdmin ? (
                    <WideControl>
                      <IconField
                        icon={PhotoCameraOutlinedIcon}
                        label="Photo"
                        size="small"
                        value={doctor.photoId ?? ''}
                        onChange={(event) =>
                          setDoctor((current) =>
                            current === null
                              ? current
                              : {
                                  ...current,
                                  photoId:
                                    event.target.value.trim().length === 0
                                      ? null
                                      : event.target.value,
                                },
                          )
                        }
                        fullWidth
                      />
                    </WideControl>
                  ) : null}
                </FieldGroup>
                <FieldGroup title="Practice">
                  <IconField
                    select
                    icon={MedicalServicesOutlinedIcon}
                    label="Specialization"
                    size="small"
                    value={doctor.specializationId}
                    onChange={(event) =>
                      setDoctor((current) =>
                        current === null
                          ? current
                          : {
                              ...current,
                              specializationId: event.target.value,
                            },
                      )
                    }
                    fullWidth
                  >
                    {specializations.map((specialization) => (
                      <MenuItem
                        key={specialization.id}
                        value={specialization.id}
                      >
                        {specialization.title}
                      </MenuItem>
                    ))}
                    {specializations.some(
                      (specialization) =>
                        specialization.id === doctor.specializationId,
                    ) ? null : (
                      <MenuItem value={doctor.specializationId}>
                        Unknown
                      </MenuItem>
                    )}
                  </IconField>
                  <IconField
                    select
                    icon={ApartmentOutlinedIcon}
                    label="Office"
                    size="small"
                    value={doctor.officeId}
                    onChange={(event) =>
                      setDoctor((current) =>
                        current === null
                          ? current
                          : { ...current, officeId: event.target.value },
                      )
                    }
                    fullWidth
                  >
                    {offices.map((office) => (
                      <MenuItem key={office.id} value={office.id}>
                        {office.title}
                      </MenuItem>
                    ))}
                    {offices.some(
                      (office) => office.id === doctor.officeId,
                    ) ? null : (
                      <MenuItem value={doctor.officeId}>Unknown</MenuItem>
                    )}
                  </IconField>
                </FieldGroup>
                <FieldGroup title="Dates">
                  <DateField
                    label="Birth date"
                    size="small"
                    value={doctor.birthDate}
                    onChange={(event) =>
                      setDoctor((current) =>
                        current === null
                          ? current
                          : { ...current, birthDate: event.target.value },
                      )
                    }
                    fullWidth
                    slotProps={{
                      htmlInput: { max: todayDateInputValue() },
                      input: {
                        startAdornment: (
                          <FieldIcon icon={CalendarMonthOutlinedIcon} />
                        ),
                      },
                    }}
                  />
                  <DateField
                    label="Work start date"
                    size="small"
                    value={doctor.workStartDate}
                    onChange={(event) =>
                      setDoctor((current) =>
                        current === null
                          ? current
                          : { ...current, workStartDate: event.target.value },
                      )
                    }
                    fullWidth
                    slotProps={{
                      htmlInput: { max: todayDateInputValue() },
                      input: {
                        startAdornment: (
                          <FieldIcon icon={WorkOutlineOutlinedIcon} />
                        ),
                      },
                    }}
                  />
                </FieldGroup>
              </FieldGroups>
              {message ? <Alert severity="success">{message}</Alert> : null}
              <EditorActions>
                {isAdmin ? (
                  <Button
                    type="button"
                    color="error"
                    variant="outlined"
                    onClick={() => {
                      setDeleteError(null);
                      setIsDeleteOpen(true);
                    }}
                    disabled={isSaving || isDeleting}
                  >
                    Delete doctor
                  </Button>
                ) : null}
                <FormSubmit
                  type="submit"
                  variant="contained"
                  disabled={isSaving || isDeleting}
                >
                  {isSaving ? 'Saving doctor' : 'Save doctor'}
                </FormSubmit>
              </EditorActions>
              <Dialog
                open={isDeleteOpen}
                onClose={() => {
                  if (!isDeleting) {
                    setIsDeleteOpen(false);
                  }
                }}
              >
                <DialogTitle>Delete this doctor?</DialogTitle>
                <DialogContent>
                  <DialogContentText>
                    {accountLeftId === null
                      ? 'Are you sure you want to delete this doctor? The account is deleted as well.'
                      : 'The doctor was deleted. The account is still there.'}
                  </DialogContentText>
                  {deleteError ? (
                    <Alert severity="error">{deleteError}</Alert>
                  ) : null}
                </DialogContent>
                <DialogActions>
                  <Button
                    type="button"
                    onClick={() => setIsDeleteOpen(false)}
                    disabled={isDeleting}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    color="error"
                    variant="contained"
                    onClick={confirmDelete}
                    disabled={isDeleting}
                  >
                    {deleteActionLabel(isDeleting, accountLeftId !== null)}
                  </Button>
                </DialogActions>
              </Dialog>
            </PageEditor>
          ) : (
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
                <DetailValue>
                  {recordTitle(offices, doctor.officeId)}
                </DetailValue>
              </DetailRow>
              <DetailRow>
                <DetailLabel>Birth date</DetailLabel>
                <DetailValue>
                  {dayjs(doctor.birthDate).format(dateFormat)}
                </DetailValue>
              </DetailRow>
              <DetailRow>
                <DetailLabel>Work start date</DetailLabel>
                <DetailValue>
                  {dayjs(doctor.workStartDate).format(dateFormat)}
                </DetailValue>
              </DetailRow>
            </DetailList>
          )}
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
        </>
      ) : null}
    </DoctorPage>
  );
}
