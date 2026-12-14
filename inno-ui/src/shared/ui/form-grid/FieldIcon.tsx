import type { ElementType } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import { FieldIconSlot } from './form-grid.styles';

type FieldIconProps = {
  icon: ElementType;
};

export function FieldIcon({ icon: Icon }: FieldIconProps) {
  return (
    <InputAdornment position="start">
      <FieldIconSlot>
        <Icon />
      </FieldIconSlot>
    </InputAdornment>
  );
}
