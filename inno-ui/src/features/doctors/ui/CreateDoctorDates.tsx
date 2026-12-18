import type { ChangeEvent } from 'react';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import { todayDateInputValue } from '@/shared/lib/iso-date';
import { DateField } from '@/shared/ui/date-field/DateField';
import { FieldGroup } from '@/shared/ui/editor-fields/FieldGroup';
import { WideControl } from '@/shared/ui/editor-fields/editor-fields.styles';
import { FieldIcon } from '@/shared/ui/form-grid/FieldIcon';
import type { CreateDoctorValues } from '../model/doctor';

type CreateDoctorDatesProps = {
  birthDate: string;
  workStartDate: string;
  onChange: (
    name: keyof CreateDoctorValues,
  ) => (event: ChangeEvent<HTMLInputElement>) => void;
};

export function CreateDoctorDates({
  birthDate,
  workStartDate,
  onChange,
}: CreateDoctorDatesProps) {
  return (
    <WideControl>
      <FieldGroup title="Dates">
        <DateField
          label="Birth date"
          size="small"
          value={birthDate}
          onChange={onChange('birthDate')}
          required
          fullWidth
          slotProps={{
            htmlInput: { max: todayDateInputValue() },
            input: {
              startAdornment: <FieldIcon icon={CalendarMonthOutlinedIcon} />,
            },
          }}
        />
        <DateField
          label="Work start date"
          size="small"
          value={workStartDate}
          onChange={onChange('workStartDate')}
          required
          fullWidth
          slotProps={{
            htmlInput: { max: todayDateInputValue() },
            input: {
              startAdornment: <FieldIcon icon={WorkOutlineOutlinedIcon} />,
            },
          }}
        />
      </FieldGroup>
    </WideControl>
  );
}
