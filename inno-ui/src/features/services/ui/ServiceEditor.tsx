import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import { servicePriceSchema, updateService } from '@/entities/service';
import type { Service } from '@/entities/service';
import {
  EditorActions,
  EditorForm,
  FormSubmit,
} from '@/shared/ui/editor-fields/editor-fields.styles';
import type { NamedDoctor } from '../api/services';
import { DeleteServiceButton } from './DeleteServiceButton';
import { ServiceFields } from './ServiceFields';

type ServiceEditorProps = {
  service: Service;
  doctors: NamedDoctor[];
  doctorError: string | null;
  onRetryDoctors: () => void;
  onSaved: (service: Service) => void;
};

type ServiceDraft = {
  title: string;
  description: string;
  price: string;
  isActive: boolean;
  doctorId: string;
};

function draftFromService(service: Service): ServiceDraft {
  return {
    title: service.title,
    description: service.description,
    price: String(service.price),
    isActive: service.isActive,
    doctorId: service.doctorId,
  };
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
  const [isDeleting, setIsDeleting] = useState(false);
  if (service.id !== trackedServiceId) {
    setTrackedServiceId(service.id);
    setDraft(draftFromService(service));
    setError(null);
    setNotice(null);
    setIsDeleting(false);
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
      !servicePriceSchema.safeParse(price).success
    ) {
      setError('Fill in the title, description, price, and doctor.');
      setNotice(null);
      return;
    }
    const nextService: Service = {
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
      <ServiceFields
        values={draft}
        doctors={doctorOptions}
        doctorError={doctorError}
        priceStep="0.01"
        onChange={update}
        onActiveChange={(isActive) =>
          setDraft((current) => ({ ...current, isActive }))
        }
        onRetryDoctors={onRetryDoctors}
      />
      {error ? <Alert severity="error">{error}</Alert> : null}
      {notice ? <Alert severity="success">{notice}</Alert> : null}
      <EditorActions>
        <DeleteServiceButton
          serviceId={service.id}
          disabled={isSaving}
          onPendingChange={setIsDeleting}
        />
        <FormSubmit
          type="submit"
          variant="contained"
          disabled={isSaving || isDeleting}
        >
          Save service
        </FormSubmit>
      </EditorActions>
    </EditorForm>
  );
}
