import type { ChangeEvent } from 'react';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MedicalServicesOutlinedIcon from '@mui/icons-material/MedicalServicesOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import MenuItem from '@mui/material/MenuItem';
import type { Office } from '@/entities/office';
import type { Specialization } from '@/entities/specialization';
import { FieldGroup } from '@/shared/ui/editor-fields/FieldGroup';
import { FieldGroups } from '@/shared/ui/editor-fields/editor-fields.styles';
import { IconField } from '@/shared/ui/form-grid/IconField';
import type { CreateDoctorValues } from '../model/doctor';
import { CreateDoctorDates } from './CreateDoctorDates';

type CreateDoctorFieldsProps = {
  values: CreateDoctorValues;
  offices: readonly Office[];
  specializations: readonly Specialization[];
  onChange: (
    name: keyof CreateDoctorValues,
  ) => (event: ChangeEvent<HTMLInputElement>) => void;
};

export function CreateDoctorFields({
  values,
  offices,
  specializations,
  onChange,
}: CreateDoctorFieldsProps) {
  return (
    <FieldGroups>
      <FieldGroup title="Account">
        <IconField
          icon={EmailOutlinedIcon}
          label="Email"
          type="text"
          value={values.email}
          onChange={onChange('email')}
          required
          autoComplete="email"
          slotProps={{ htmlInput: { lang: 'en', inputMode: 'email' } }}
        />
        <IconField
          icon={LockOutlinedIcon}
          label="Password"
          type="password"
          value={values.password}
          onChange={onChange('password')}
          required
        />
      </FieldGroup>
      <FieldGroup title="Name">
        <IconField
          icon={PersonOutlinedIcon}
          label="First name"
          value={values.firstName}
          onChange={onChange('firstName')}
          required
        />
        <IconField
          icon={AccountCircleOutlinedIcon}
          label="Middle name"
          value={values.middleName}
          onChange={onChange('middleName')}
        />
        <IconField
          icon={BadgeOutlinedIcon}
          label="Last name"
          value={values.lastName}
          onChange={onChange('lastName')}
          required
        />
      </FieldGroup>
      <FieldGroup title="Contact">
        <IconField
          icon={PhoneOutlinedIcon}
          label="Phone number"
          value={values.phoneNumber}
          onChange={onChange('phoneNumber')}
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
          onChange={onChange('officeId')}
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
          onChange={onChange('specializationId')}
          required
        >
          {specializations.map((specialization) => (
            <MenuItem key={specialization.id} value={specialization.id}>
              {specialization.title}
            </MenuItem>
          ))}
        </IconField>
      </FieldGroup>
      <CreateDoctorDates
        birthDate={values.birthDate}
        workStartDate={values.workStartDate}
        onChange={onChange}
      />
    </FieldGroups>
  );
}
