import type { ElementType } from 'react';
import TextField from '@mui/material/TextField';
import type { TextFieldProps } from '@mui/material/TextField';
import { FieldIconSlot, IconFieldRoot } from './form-grid.styles';

type IconFieldProps = TextFieldProps & {
  icon: ElementType;
};

export function IconField({ icon: Icon, ...props }: IconFieldProps) {
  return (
    <IconFieldRoot>
      <FieldIconSlot aria-hidden="true">
        <Icon />
      </FieldIconSlot>
      <TextField size="small" fullWidth {...props} />
    </IconFieldRoot>
  );
}
