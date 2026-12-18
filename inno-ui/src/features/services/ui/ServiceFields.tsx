import type { ChangeEvent } from 'react';
import NotesOutlinedIcon from '@mui/icons-material/NotesOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import TitleOutlinedIcon from '@mui/icons-material/TitleOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import { servicePriceSchema } from '@/entities/service';
import { FieldGroup } from '@/shared/ui/editor-fields/FieldGroup';
import {
  ControlRow,
  FieldGroups,
  WideControl,
} from '@/shared/ui/editor-fields/editor-fields.styles';
import { IconField } from '@/shared/ui/form-grid/IconField';
import type { NamedDoctor } from '../api/services';

export type ServiceFieldValues = {
  title: string;
  description: string;
  price: string;
  isActive: boolean;
  doctorId: string;
};

type ServiceFieldsProps = {
  values: ServiceFieldValues;
  doctors: readonly NamedDoctor[];
  doctorError?: string | null;
  priceStep?: string;
  onChange: (
    field: 'title' | 'description' | 'price' | 'doctorId',
  ) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onActiveChange: (isActive: boolean) => void;
  onRetryDoctors?: () => void;
};

function isAllowedPrice(value: string): boolean {
  if (value.trim().length === 0) {
    return true;
  }
  const price = Number(value);
  return !Number.isNaN(price) && servicePriceSchema.safeParse(price).success;
}

export function ServiceFields({
  values,
  doctors,
  doctorError = null,
  priceStep,
  onChange,
  onActiveChange,
  onRetryDoctors,
}: ServiceFieldsProps) {
  return (
    <FieldGroups>
      <FieldGroup title="Service">
        <IconField
          icon={TitleOutlinedIcon}
          label="Title"
          value={values.title}
          onChange={onChange('title')}
          required
        />
        <IconField
          icon={PaymentsOutlinedIcon}
          label="Price"
          type="number"
          value={values.price}
          slotProps={{
            htmlInput: { min: 0, ...(priceStep ? { step: priceStep } : {}) },
          }}
          onChange={(event) => {
            if (!isAllowedPrice(event.target.value)) {
              return;
            }
            onChange('price')(event);
          }}
          required
        />
        <WideControl>
          <IconField
            icon={NotesOutlinedIcon}
            label="Description"
            value={values.description}
            onChange={onChange('description')}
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
              value={values.doctorId}
              onChange={onChange('doctorId')}
              required
            >
              {doctors.map((doctor) => (
                <MenuItem key={doctor.id} value={doctor.id}>
                  {doctor.name}
                </MenuItem>
              ))}
            </IconField>
            <FormControlLabel
              control={
                <Switch
                  checked={values.isActive}
                  onChange={(event) => onActiveChange(event.target.checked)}
                />
              }
              label="Active"
            />
          </ControlRow>
          {doctorError !== null && onRetryDoctors ? (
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
  );
}
