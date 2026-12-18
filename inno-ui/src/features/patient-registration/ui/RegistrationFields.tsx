import type { ChangeEvent } from 'react';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import TextField from '@mui/material/TextField';
import { FieldGrid, WideField } from '@/shared/ui/form-grid/form-grid.styles';
import type { PatientRegistrationValues } from '../model/patient-registration';
import { RegistrationIcon } from './RegistrationIcon';
import { RegistrationPersonalFields } from './RegistrationPersonalFields';

type FieldErrors = Partial<Record<keyof PatientRegistrationValues, string>>;

type RegistrationFieldsProps = {
  values: PatientRegistrationValues;
  errors: FieldErrors;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function RegistrationFields({
  values,
  errors,
  onChange,
}: RegistrationFieldsProps) {
  return (
    <FieldGrid>
      <WideField>
        <TextField
          name="email"
          label="Email"
          type="email"
          value={values.email}
          onChange={onChange}
          error={Boolean(errors.email)}
          helperText={errors.email}
          required
          fullWidth
          autoComplete="email"
          slotProps={{
            input: {
              startAdornment: <RegistrationIcon icon={EmailOutlinedIcon} />,
            },
          }}
        />
      </WideField>
      <WideField>
        <TextField
          name="password"
          label="Password"
          type="password"
          value={values.password}
          onChange={onChange}
          required
          fullWidth
          autoComplete="new-password"
          slotProps={{
            input: {
              startAdornment: <RegistrationIcon icon={LockOutlinedIcon} />,
            },
          }}
        />
      </WideField>
      <TextField
        name="firstName"
        label="First name"
        value={values.firstName}
        onChange={onChange}
        required
        fullWidth
        autoComplete="given-name"
        slotProps={{
          input: {
            startAdornment: <RegistrationIcon icon={PersonOutlinedIcon} />,
          },
        }}
      />
      <TextField
        name="lastName"
        label="Last name"
        value={values.lastName}
        onChange={onChange}
        required
        fullWidth
        autoComplete="family-name"
        slotProps={{
          input: {
            startAdornment: <RegistrationIcon icon={BadgeOutlinedIcon} />,
          },
        }}
      />
      <WideField>
        <TextField
          name="middleName"
          label="Middle name"
          value={values.middleName}
          onChange={onChange}
          fullWidth
          autoComplete="additional-name"
          slotProps={{
            input: {
              startAdornment: (
                <RegistrationIcon icon={AccountCircleOutlinedIcon} />
              ),
            },
          }}
        />
      </WideField>
      <WideField>
        <TextField
          name="phoneNumber"
          label="Phone number"
          type="tel"
          value={values.phoneNumber}
          onChange={onChange}
          error={Boolean(errors.phoneNumber)}
          helperText={
            errors.phoneNumber ?? 'International format, such as +447911123456.'
          }
          required
          fullWidth
          autoComplete="tel"
          slotProps={{
            input: {
              startAdornment: <RegistrationIcon icon={PhoneOutlinedIcon} />,
            },
          }}
        />
      </WideField>
      <RegistrationPersonalFields
        values={values}
        errors={errors}
        onChange={onChange}
      />
    </FieldGrid>
  );
}
