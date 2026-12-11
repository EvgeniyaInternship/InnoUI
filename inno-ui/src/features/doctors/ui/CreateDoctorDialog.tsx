import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MedicalServicesOutlinedIcon from '@mui/icons-material/MedicalServicesOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import MenuItem from '@mui/material/MenuItem';
import { todayDateInputValue } from '@/shared/lib/iso-date';
import { DateField } from '@/shared/ui/date-field/DateField';
import { FieldIcon } from '@/shared/ui/form-grid/FieldIcon';
import { IconField } from '@/shared/ui/form-grid/IconField';
import { createDoctor } from '../api/doctors';
import { loadOffices, loadSpecializations } from '@/shared/api/facility';
import type { FacilityRecord } from '@/shared/api/facility';
import {
  emptyCreateDoctor,
  isEmail,
  isGuid,
  isPhoneNumber,
} from '../model/doctor';
import type { CreateDoctorValues } from '../model/doctor';
import {
  EditorForm,
  PlainFields,
  WideControl,
} from '@/shared/ui/editor-fields/editor-fields.styles';

type CreateDoctorDialogProps = {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
};

export function CreateDoctorDialog({
  open,
  onClose,
  onCreated,
}: CreateDoctorDialogProps) {
  const [values, setValues] = useState<CreateDoctorValues>(emptyCreateDoctor);
  const [offices, setOffices] = useState<FacilityRecord[]>([]);
  const [specializations, setSpecializations] = useState<FacilityRecord[]>([]);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [optionsReady, setOptionsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [trackedOpen, setTrackedOpen] = useState(open);
  if (open !== trackedOpen) {
    setTrackedOpen(open);
    if (open) {
      setOptionsReady(false);
      setOptionsError(null);
    }
  }
  const officeIsListed = offices.some(
    (office) => isGuid(office.id) && office.id === values.officeId,
  );
  const specializationIsListed = specializations.some(
    (specialization) =>
      isGuid(specialization.id) &&
      specialization.id === values.specializationId,
  );
  const canCreate =
    optionsReady &&
    optionsError === null &&
    officeIsListed &&
    specializationIsListed &&
    !isSaving;

  useEffect(() => {
    if (!open) {
      return;
    }
    let isCurrent = true;
    void Promise.all([loadOffices(), loadSpecializations()])
      .then(([nextOffices, nextSpecializations]) => {
        if (!isCurrent) {
          return;
        }
        setOffices(nextOffices);
        setSpecializations(nextSpecializations);
        setValues((current) => ({
          ...current,
          officeId: nextOffices.some((office) => office.id === current.officeId)
            ? current.officeId
            : '',
          specializationId: nextSpecializations.some(
            (specialization) => specialization.id === current.specializationId,
          )
            ? current.specializationId
            : '',
        }));
        setOptionsReady(true);
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setOptionsError(
            loadError instanceof Error
              ? loadError.message
              : 'Could not load offices and specializations.',
          );
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [open]);

  const update =
    (name: keyof CreateDoctorValues) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      setValues((current) => ({ ...current, [name]: event.target.value }));
      setError(null);
    };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const message = validate(values, offices, specializations);
    if (message !== null) {
      setError(message);
      return;
    }
    setIsSaving(true);
    void createDoctor(values)
      .then(() => {
        setValues(emptyCreateDoctor);
        onCreated();
      })
      .catch((createError: unknown) => {
        setError(
          createError instanceof Error
            ? createError.message
            : 'Could not create the doctor.',
        );
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Create doctor</DialogTitle>
      <DialogContent sx={{ paddingTop: 1 }}>
        <EditorForm id="create-doctor-form" onSubmit={handleSubmit}>
          <PlainFields>
            <IconField
              icon={EmailOutlinedIcon}
              label="Email"
              type="email"
              value={values.email}
              onChange={update('email')}
              required
            />
            <IconField
              icon={LockOutlinedIcon}
              label="Password"
              type="password"
              value={values.password}
              onChange={update('password')}
              required
            />
            <IconField
              icon={PersonOutlinedIcon}
              label="First name"
              value={values.firstName}
              onChange={update('firstName')}
              required
            />
            <IconField
              icon={AccountCircleOutlinedIcon}
              label="Middle name"
              value={values.middleName}
              onChange={update('middleName')}
            />
            <WideControl>
              <IconField
                icon={BadgeOutlinedIcon}
                label="Last name"
                value={values.lastName}
                onChange={update('lastName')}
                required
              />
            </WideControl>
            <WideControl>
              <IconField
                icon={PhoneOutlinedIcon}
                label="Phone number"
                value={values.phoneNumber}
                onChange={update('phoneNumber')}
                helperText="International format, such as +447911123456."
                required
              />
            </WideControl>
            <IconField
              select
              icon={ApartmentOutlinedIcon}
              label="Office"
              value={values.officeId}
              onChange={update('officeId')}
              required
            >
              {offices.map((office) => (
                <MenuItem key={office.id} value={office.id}>
                  {office.title}
                </MenuItem>
              ))}
            </IconField>
            <IconField
              select
              icon={MedicalServicesOutlinedIcon}
              label="Specialization"
              value={values.specializationId}
              onChange={update('specializationId')}
              required
            >
              {specializations.map((specialization) => (
                <MenuItem key={specialization.id} value={specialization.id}>
                  {specialization.title}
                </MenuItem>
              ))}
            </IconField>
            <DateField
              label="Birth date"
              size="small"
              value={values.birthDate}
              onChange={update('birthDate')}
              required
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
              value={values.workStartDate}
              onChange={update('workStartDate')}
              required
              fullWidth
              slotProps={{
                htmlInput: { max: todayDateInputValue() },
                input: {
                  startAdornment: <FieldIcon icon={WorkOutlineOutlinedIcon} />,
                },
              }}
            />
          </PlainFields>
          {!optionsReady && optionsError === null ? (
            <Alert severity="info">Loading offices and specializations.</Alert>
          ) : null}
          {optionsError ? <Alert severity="error">{optionsError}</Alert> : null}
          {optionsReady &&
          (offices.length === 0 || specializations.length === 0) ? (
            <Alert severity="error">
              Offices and specializations are not available.
            </Alert>
          ) : null}
          {error ? <Alert severity="error">{error}</Alert> : null}
        </EditorForm>
      </DialogContent>
      <DialogActions>
        <Button type="button" onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="create-doctor-form"
          variant="contained"
          disabled={!canCreate}
        >
          {isSaving ? 'Creating doctor' : 'Create doctor'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function isPastDateInput(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.getTime() < Date.now();
}

function validate(
  values: CreateDoctorValues,
  offices: readonly FacilityRecord[],
  specializations: readonly FacilityRecord[],
): string | null {
  if (!isEmail(values.email.trim())) {
    return 'Invalid email format.';
  }
  if (values.password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (
    values.firstName.trim().length === 0 ||
    values.lastName.trim().length === 0
  ) {
    return 'First name and last name are required.';
  }
  if (!isPhoneNumber(values.phoneNumber)) {
    return 'Invalid phone number format.';
  }
  if (
    !isPastDateInput(values.birthDate) ||
    !isPastDateInput(values.workStartDate)
  ) {
    return 'Birth date and work start date must be in the past.';
  }
  const officeIsListed = offices.some(
    (office) => isGuid(office.id) && office.id === values.officeId,
  );
  const specializationIsListed = specializations.some(
    (specialization) =>
      isGuid(specialization.id) &&
      specialization.id === values.specializationId,
  );
  if (!officeIsListed || !specializationIsListed) {
    return 'Choose an office and a specialization.';
  }
  return null;
}
