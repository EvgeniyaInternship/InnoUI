import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import NotesOutlinedIcon from '@mui/icons-material/NotesOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import TitleOutlinedIcon from '@mui/icons-material/TitleOutlined';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import type { DoctorService } from '@/shared/api/facility';
import { FieldGroup } from '@/shared/ui/editor-fields/FieldGroup';
import {
  ControlRow,
  EditorForm,
  FieldGroups,
  FormSubmit,
  WideControl,
} from '@/shared/ui/editor-fields/editor-fields.styles';
import { zeroOrGreaterSchema } from '@/shared/lib/validation';
import { IconField } from '@/shared/ui/form-grid/IconField';
import { updateService } from '../api/services';
import type { NamedDoctor } from '../api/services';

type ServiceEditorProps = {
  service: DoctorService;
  doctors: NamedDoctor[];
  doctorError: string | null;
  onRetryDoctors: () => void;
  onSaved: (service: DoctorService) => void;
};

type ServiceDraft = {
  title: string;
  description: string;
  price: string;
  isActive: boolean;
  doctorId: string;
};

function draftFromService(service: DoctorService): ServiceDraft {
  return {
    title: service.title,
    description: service.description,
    price: String(service.price),
    isActive: service.isActive,
    doctorId: service.doctorId,
  };
}

function isAllowedPrice(value: string): boolean {
  if (value.trim().length === 0) {
    return true;
  }
  const price = Number(value);
  return !Number.isNaN(price) && price >= 0;
}

export function ServiceEditor({
  service,
  doctors,
  doctorError,
  onRetryDoctors,
  onSaved,
}: ServiceEditorProps) {
  const [draft, setDraft] = useState<ServiceDraft>(() =>
    draftFromService(service),
  );
  const [trackedServiceId, setTrackedServiceId] = useState(service.id);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  if (service.id !== trackedServiceId) {
    setTrackedServiceId(service.id);
    setDraft(draftFromService(service));
    setError(null);
    setNotice(null);
  }
  const doctorOptions = doctors.some((doctor) => doctor.id === draft.doctorId)
    ? doctors
    : [
        { id: draft.doctorId, name: 'Doctor', specializationId: '' },
        ...doctors,
      ];

  const update =
    (field: 'title' | 'description' | 'price' | 'doctorId') =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setDraft((current) => ({ ...current, [field]: event.target.value }));
    };

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const price = Number(draft.price);
    if (
      draft.title.trim().length === 0 ||
      draft.description.trim().length === 0 ||
      draft.doctorId.length === 0 ||
      draft.price.trim().length === 0 ||
      !zeroOrGreaterSchema.safeParse(price).success
    ) {
      setError('Fill in the title, description, price, and doctor.');
      setNotice(null);
      return;
    }
    const nextService: DoctorService = {
      ...service,
      title: draft.title.trim(),
      description: draft.description.trim(),
      price,
      isActive: draft.isActive,
      doctorId: draft.doctorId,
    };
    setIsSaving(true);
    setError(null);
    setNotice(null);
    void updateService(nextService)
      .then(() => {
        onSaved(nextService);
        setNotice('Service saved.');
      })
      .catch((saveError: unknown) => {
        setError(
          saveError instanceof Error
            ? saveError.message
            : 'Could not save the service.',
        );
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  return (
    <EditorForm onSubmit={save}>
      <FieldGroups>
        <FieldGroup title="Service">
          <IconField
            icon={TitleOutlinedIcon}
            label="Title"
            value={draft.title}
            onChange={update('title')}
            required
          />
          <IconField
            icon={PaymentsOutlinedIcon}
            label="Price"
            type="number"
            value={draft.price}
            slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
            onChange={(event) => {
              if (!isAllowedPrice(event.target.value)) {
                return;
              }
              update('price')(event);
            }}
            required
          />
          <WideControl>
            <IconField
              icon={NotesOutlinedIcon}
              label="Description"
              value={draft.description}
              onChange={update('description')}
              required
              multiline
              minRows={2}
            />
          </WideControl>
        </FieldGroup>
        <FieldGroup title="Assignment">
          <WideControl>
            <ControlRow>
              <IconField
                select
                icon={PersonOutlinedIcon}
                label="Doctor"
                value={draft.doctorId}
                onChange={update('doctorId')}
                required
              >
                {doctorOptions.map((doctor) => (
                  <MenuItem key={doctor.id} value={doctor.id}>
                    {doctor.name}
                  </MenuItem>
                ))}
              </IconField>
              <FormControlLabel
                control={
                  <Switch
                    checked={draft.isActive}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        isActive: event.target.checked,
                      }))
                    }
                  />
                }
                label="Active"
              />
            </ControlRow>
            {doctorError !== null ? (
              <Alert
                severity="error"
                action={
                  <Button
                    type="button"
                    color="inherit"
                    size="small"
                    onClick={onRetryDoctors}
                  >
                    Retry
                  </Button>
                }
              >
                {doctorError}
              </Alert>
            ) : null}
          </WideControl>
        </FieldGroup>
      </FieldGroups>
      {error ? <Alert severity="error">{error}</Alert> : null}
      {notice ? <Alert severity="success">{notice}</Alert> : null}
      <FormSubmit type="submit" variant="contained" disabled={isSaving}>
        Save service
      </FormSubmit>
    </EditorForm>
  );
}
