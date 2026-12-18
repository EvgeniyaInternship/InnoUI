import type { ChangeEvent } from 'react';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import HealthAndSafetyOutlinedIcon from '@mui/icons-material/HealthAndSafetyOutlined';
import TextField from '@mui/material/TextField';
import { todayDateInputValue } from '@/shared/lib/iso-date';
import { DateField } from '@/shared/ui/date-field/DateField';
import { InsurancePattern } from '@/shared/ui/form-grid/form-grid.styles';
import type { PatientRegistrationValues } from '../model/patient-registration';
import { RegistrationIcon } from './RegistrationIcon';

type FieldErrors = Partial<Record<keyof PatientRegistrationValues, string>>;

type RegistrationPersonalFieldsProps = {
  values: PatientRegistrationValues;
  errors: FieldErrors;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function RegistrationPersonalFields({
  values,
  errors,
  onChange,
}: RegistrationPersonalFieldsProps) {
  return (
    <>
      <DateField
        name="birthDate"
        label="Birth date"
        value={values.birthDate}
        onChange={onChange}
        required
        fullWidth
        slotProps={{
          htmlInput: { max: todayDateInputValue() },
          input: {
            startAdornment: (
              <RegistrationIcon icon={CalendarMonthOutlinedIcon} />
            ),
          },
        }}
      />
      <TextField
        name="insuranceNumber"
        label="Insurance number"
        value={values.insuranceNumber}
        onChange={onChange}
        error={Boolean(errors.insuranceNumber)}
        helperText={
          <>
            {errors.insuranceNumber ? (
              <span>{errors.insuranceNumber}</span>
            ) : null}
            <InsurancePattern>
              National Insurance number, such as AB 12 34 56 C.
            </InsurancePattern>
          </>
        }
        required
        fullWidth
        slotProps={{
          input: {
            startAdornment: (
              <RegistrationIcon icon={HealthAndSafetyOutlinedIcon} />
            ),
          },
        }}
      />
    </>
  );
}
