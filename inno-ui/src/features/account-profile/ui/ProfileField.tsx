import type { ChangeEvent } from 'react';
import type { SvgIconComponent } from '@mui/icons-material';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import type { Account } from '@/entities/account';
import { FieldIconSlot } from '@/shared/ui/form-grid/form-grid.styles';

type ProfileFieldProps = {
  name: keyof Account;
  label: string;
  value: string;
  type?: string;
  autoComplete: string;
  error?: string;
  helperText?: string;
  icon: SvgIconComponent;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function ProfileField({
  name,
  label,
  value,
  type = 'text',
  autoComplete,
  error,
  helperText,
  icon: Icon,
  onChange,
}: ProfileFieldProps) {
  return (
    <TextField
      name={name}
      label={label}
      type={type}
      value={value}
      onChange={onChange}
      error={Boolean(error)}
      helperText={error ?? helperText}
      required={name !== 'middleName'}
      fullWidth
      autoComplete={autoComplete}
      slotProps={{
        input: { startAdornment: <ProfileIcon icon={Icon} /> },
      }}
    />
  );
}

export function ProfileIcon({ icon: Icon }: { icon: SvgIconComponent }) {
  return (
    <InputAdornment position="start">
      <FieldIconSlot>
        <Icon />
      </FieldIconSlot>
    </InputAdornment>
  );
}
