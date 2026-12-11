import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { todayDateInputValue } from '@/shared/lib/iso-date';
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
  FieldGroup,
  GroupTitle,
  WideControl,
} from '@/shared/ui/editor-fields/editor-fields.styles';
import { FieldGroups } from './DoctorCatalog.styles';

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
          <FieldGroups>
            <FieldGroup>
              <GroupTitle>Account</GroupTitle>
              <TextField
                label="Email"
                type="email"
                size="small"
                value={values.email}
                onChange={update('email')}
                required
                fullWidth
              />
              <TextField
                label="Password"
                type="password"
                size="small"
                value={values.password}
                onChange={update('password')}
                required
                fullWidth
              />
            </FieldGroup>
            <FieldGroup>
              <GroupTitle>Name</GroupTitle>
              <TextField
                label="First name"
                size="small"
                value={values.firstName}
                onChange={update('firstName')}
                required
                fullWidth
              />
              <TextField
                label="Middle name"
                size="small"
                value={values.middleName}
                onChange={update('middleName')}
                fullWidth
              />
              <WideControl>
                <TextField
                  label="Last name"
                  size="small"
                  value={values.lastName}
                  onChange={update('lastName')}
                  required
                  fullWidth
                />
              </WideControl>
            </FieldGroup>
            <FieldGroup>
              <GroupTitle>Contact</GroupTitle>
              <WideControl>
                <TextField
                  label="Phone number"
                  size="small"
                  value={values.phoneNumber}
                  onChange={update('phoneNumber')}
                  helperText="International format, such as +447911123456."
                  required
                  fullWidth
                />
              </WideControl>
            </FieldGroup>
            <FieldGroup>
              <GroupTitle>Practice</GroupTitle>
              <TextField
                select
                label="Office"
                size="small"
                value={values.officeId}
                onChange={update('officeId')}
                required
                fullWidth
              >
                {offices.map((office) => (
                  <MenuItem key={office.id} value={office.id}>
                    {office.title}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Specialization"
                size="small"
                value={values.specializationId}
                onChange={update('specializationId')}
                required
                fullWidth
              >
                {specializations.map((specialization) => (
                  <MenuItem key={specialization.id} value={specialization.id}>
                    {specialization.title}
                  </MenuItem>
                ))}
              </TextField>
            </FieldGroup>
            <FieldGroup>
              <GroupTitle>Dates</GroupTitle>
              <TextField
                label="Birth date"
                type="date"
                size="small"
                value={values.birthDate}
                onChange={update('birthDate')}
                required
                fullWidth
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { max: todayDateInputValue() },
                }}
              />
              <TextField
                label="Work start date"
                type="date"
                size="small"
                value={values.workStartDate}
                onChange={update('workStartDate')}
                required
                fullWidth
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { max: todayDateInputValue() },
                }}
              />
            </FieldGroup>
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
  if (values.birthDate.length === 0 || values.workStartDate.length === 0) {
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
