import type { ElementType } from 'react';
import TextField from '@mui/material/TextField';
import type { TextFieldProps } from '@mui/material/TextField';
import { FieldIcon } from './FieldIcon';

type IconFieldProps = TextFieldProps & {
  icon: ElementType;
};

export function IconField({ icon, slotProps, ...props }: IconFieldProps) {
  const input =
    slotProps?.input !== undefined && typeof slotProps.input !== 'function'
      ? slotProps.input
      : {};
  return (
    <TextField
      size="small"
      fullWidth
      {...props}
      slotProps={{
        ...slotProps,
        input: {
          ...input,
          startAdornment: <FieldIcon icon={icon} />,
        },
      }}
    />
  );
}
