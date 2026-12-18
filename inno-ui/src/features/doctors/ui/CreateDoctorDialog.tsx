import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { guidSchema } from '@/shared/lib/validation';
import { EditorForm } from '@/shared/ui/editor-fields/editor-fields.styles';
import { createDoctor } from '@/entities/doctor';
import type { Office } from '@/entities/office';
import type { Specialization } from '@/entities/specialization';
import { emptyCreateDoctor, validateCreateDoctor } from '../model/doctor';
import type { CreateDoctorValues } from '../model/doctor';
import { CreateDoctorFields } from './CreateDoctorFields';

type CreateDoctorDialogProps = {
  open: boolean;
  offices: readonly Office[];
  specializations: readonly Specialization[];
  optionsReady: boolean;
  optionsError: string | null;
  onRetryOptions: () => void;
  onClose: () => void;
  onCreated: () => void;
};

export function CreateDoctorDialog({
  open,
  offices,
  specializations,
  optionsReady,
  optionsError,
  onRetryOptions,
  onClose,
  onCreated,
}: CreateDoctorDialogProps) {
  const [values, setValues] = useState<CreateDoctorValues>(emptyCreateDoctor);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const theme = useTheme();
  const isCompactDialog = useMediaQuery(theme.breakpoints.down('sm'));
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
  const update =
    (name: keyof CreateDoctorValues) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      setValues((current) => ({ ...current, [name]: event.target.value }));
      setError(null);
    };
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const message = validateCreateDoctor(values, offices, specializations);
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
          <CreateDoctorFields
            values={values}
            offices={offices}
            specializations={specializations}
            onChange={update}
          />
          {!optionsReady && optionsError === null ? (
            <Alert severity="info">Loading offices and specializations.</Alert>
          ) : null}
          {optionsError ? (
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={onRetryOptions}>
                  Try again
                </Button>
              }
            >
              {optionsError}
            </Alert>
          ) : null}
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
