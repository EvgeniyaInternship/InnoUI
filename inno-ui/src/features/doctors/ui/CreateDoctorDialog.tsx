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
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { todayDateInputValue } from '@/shared/lib/iso-date';
import { firstIssueMessage, guidSchema } from '@/shared/lib/validation';
import { DateField } from '@/shared/ui/date-field/DateField';
import { FieldGroup } from '@/shared/ui/editor-fields/FieldGroup';
import {
  EditorForm,
  FieldGroups,
  WideControl,
} from '@/shared/ui/editor-fields/editor-fields.styles';
import { FieldIcon } from '@/shared/ui/form-grid/FieldIcon';
import { IconField } from '@/shared/ui/form-grid/IconField';
import { createDoctor, hasPastDoctorDates } from '@/entities/doctor';
import { loadOffices } from '@/entities/office';
import type { Office } from '@/entities/office';
import { loadSpecializations } from '@/entities/specialization';
import type { Specialization } from '@/entities/specialization';
import { createDoctorSchema, emptyCreateDoctor } from '../model/doctor';
import type { CreateDoctorValues } from '../model/doctor';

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
  const [offices, setOffices] = useState<Office[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [optionsReady, setOptionsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const theme = useTheme();
  const isCompactDialog = useMediaQuery(theme.breakpoints.down('sm'));
  const [trackedOpen, setTrackedOpen] = useState(open);
  if (open !== trackedOpen) {
    setTrackedOpen(open);
    if (open) {
      setOptionsReady(false);
      setOptionsError(null);
    }
  }
  const officeIsListed = offices.some(
    (office) =>
      guidSchema.safeParse(office.id).success && office.id === values.officeId,
  );
  const specializationIsListed = specializations.some(
    (specialization) =>
      guidSchema.safeParse(specialization.id).success &&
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
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      fullScreen={isCompactDialog}
      maxWidth="md"
      scroll="paper"
    >
      <DialogTitle>Create doctor</DialogTitle>
      <DialogContent sx={{ paddingTop: 2 }}>
        <EditorForm id="create-doctor-form" noValidate onSubmit={handleSubmit}>
          <FieldGroups>
            <FieldGroup title="Account">
              <IconField
                icon={EmailOutlinedIcon}
                label="Email"
                type="text"
                value={values.email}
                onChange={update('email')}
                required
                autoComplete="email"
                slotProps={{ htmlInput: { lang: 'en', inputMode: 'email' } }}
              />
              <IconField
                icon={LockOutlinedIcon}
                label="Password"
                type="password"
                value={values.password}
                onChange={update('password')}
                required
              />
            </FieldGroup>
            <FieldGroup title="Name">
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
              <IconField
                icon={BadgeOutlinedIcon}
                label="Last name"
                value={values.lastName}
                onChange={update('lastName')}
                required
              />
            </FieldGroup>
            <FieldGroup title="Contact">
              <IconField
                icon={PhoneOutlinedIcon}
                label="Phone number"
                value={values.phoneNumber}
                onChange={update('phoneNumber')}
                helperText="International format, such as +447911123456."
                required
              />
            </FieldGroup>
            <FieldGroup title="Practice">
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
            </FieldGroup>
            <WideControl>
              <FieldGroup title="Dates">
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
                      startAdornment: (
                        <FieldIcon icon={WorkOutlineOutlinedIcon} />
                      ),
                    },
                  }}
                />
              </FieldGroup>
            </WideControl>
          </FieldGroups>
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

function validate(
  values: CreateDoctorValues,
  offices: readonly Office[],
  specializations: readonly Specialization[],
): string | null {
  const fieldMessage = firstIssueMessage(createDoctorSchema, values);
  if (fieldMessage !== null) {
    return fieldMessage;
  }
  if (!hasPastDoctorDates(values.birthDate, values.workStartDate)) {
    return 'Birth date and work start date must be in the past.';
  }
  const officeIsListed = offices.some(
    (office) =>
      guidSchema.safeParse(office.id).success && office.id === values.officeId,
  );
  const specializationIsListed = specializations.some(
    (specialization) =>
      guidSchema.safeParse(specialization.id).success &&
      specialization.id === values.specializationId,
  );
  if (!officeIsListed || !specializationIsListed) {
    return 'Choose an office and a specialization.';
  }
  return null;
}
