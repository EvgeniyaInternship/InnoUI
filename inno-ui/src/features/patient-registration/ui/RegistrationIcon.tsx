import type { SvgIconComponent } from '@mui/icons-material';
import InputAdornment from '@mui/material/InputAdornment';
import { FieldIconSlot } from '@/shared/ui/form-grid/form-grid.styles';

export function RegistrationIcon({ icon: Icon }: { icon: SvgIconComponent }) {
  return (
    <InputAdornment position="start">
      <FieldIconSlot>
        <Icon />
      </FieldIconSlot>
    </InputAdornment>
  );
}
