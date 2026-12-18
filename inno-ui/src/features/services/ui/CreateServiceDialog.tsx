import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { createService, servicePriceSchema } from '@/entities/service';
import { EditorForm } from '@/shared/ui/editor-fields/editor-fields.styles';
import type { NamedDoctor } from '../api/services';
import { ServiceFields } from './ServiceFields';

type CreateServiceDialogProps = {
  open: boolean;
  doctors: NamedDoctor[];
  onClose: () => void;
  onCreated: () => void;
};

const emptyValues = {
  title: '',
  description: '',
  price: '',
  isActive: true,
  doctorId: '',
};

export function CreateServiceDialog({
  open,
  doctors,
  onClose,
  onCreated,
}: CreateServiceDialogProps) {
  const [values, setValues] = useState(emptyValues);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const update =
    (name: 'title' | 'description' | 'price' | 'doctorId') =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
      setValues((current) => ({ ...current, [name]: event.target.value }));
      setError(null);
    };
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const price = Number(values.price);
    if (
      values.title.trim().length === 0 ||
      values.description.trim().length === 0
    ) {
      setError('Title and description are required.');
      return;
    }
    if (!servicePriceSchema.safeParse(price).success) {
      setError('Price must be zero or greater.');
      return;
    }
    if (values.doctorId.length === 0) {
      setError('Choose a doctor.');
      return;
    }
    setIsSaving(true);
    void createService(values)
      .then(() => {
        setValues(emptyValues);
        onCreated();
      })
      .catch((createError: unknown) => {
        setError(
          createError instanceof Error
            ? createError.message
            : 'Could not create the service.',
        );
      })
      .finally(() => {
        setIsSaving(false);
      });
  };
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Create service</DialogTitle>
      <DialogContent sx={{ paddingTop: 1 }}>
        <EditorForm id="create-service-form" onSubmit={handleSubmit}>
          <ServiceFields
            values={values}
            doctors={doctors}
            onChange={update}
            onActiveChange={(isActive) =>
              setValues((current) => ({ ...current, isActive }))
            }
          />
          {error ? <Alert severity="error">{error}</Alert> : null}
        </EditorForm>
      </DialogContent>
      <DialogActions>
        <Button type="button" onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="create-service-form"
          variant="contained"
          disabled={isSaving}
        >
          {isSaving ? 'Creating service' : 'Create service'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
