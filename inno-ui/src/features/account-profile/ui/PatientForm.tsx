import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import HealthAndSafetyOutlinedIcon from '@mui/icons-material/HealthAndSafetyOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { updatePatientDetails } from '@/entities/patient';
import type { Patient } from '@/entities/patient';
import { todayDateInputValue } from '@/shared/lib/iso-date';
import { DateField } from '@/shared/ui/date-field/DateField';
import { FieldGrid } from '@/shared/ui/form-grid/form-grid.styles';
import { InsurancePattern } from '@/shared/ui/form-grid/form-grid.styles';
import {
  hasFieldErrors,
  validatePatientDetails,
} from '../model/account-profile';
import type { PatientFieldErrors } from '../model/account-profile';
import { FormActions, ProfileCard, ProfileForm } from './AccountProfile.styles';
import { ProfileIcon } from './ProfileField';

type PatientFormProps = {
  patient: Patient;
};

export function PatientForm({ patient }: PatientFormProps) {
  const [values, setValues] = useState(patient);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const formatErrors: PatientFieldErrors = isSubmitted
    ? validatePatientDetails(values)
    : {};
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setValues((current) => ({
      ...current,
      insuranceNumber: event.target.value,
    }));
    setMessage(null);
  };
  const handleBirthDateChange = (
    event: ChangeEvent<HTMLInputElement>,
  ): void => {
    setValues((current) => ({ ...current, birthDate: event.target.value }));
    setMessage(null);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setIsSubmitted(true);
    const nextErrors = validatePatientDetails(values);
    if (hasFieldErrors(nextErrors)) {
      return;
    }
    setIsSaving(true);
    setMessage(null);
    void updatePatientDetails(values)
      .then(() => {
        setIsError(false);
        setMessage('Personal information updated.');
      })
      .catch((error: unknown) => {
        setIsError(true);
        setMessage(
          error instanceof Error
            ? error.message
            : 'Could not update personal information.',
        );
      })
      .finally(() => {
        setIsSaving(false);
      });
  };
  return (
    <ProfileCard variant="outlined">
      <Typography variant="h6" component="h2">
        Personal information
      </Typography>
      <ProfileForm noValidate onSubmit={handleSubmit}>
        <FieldGrid>
          <DateField
            label="Birth date"
            value={values.birthDate}
            onChange={handleBirthDateChange}
            required
            fullWidth
            error={Boolean(formatErrors.birthDate)}
            helperText={formatErrors.birthDate}
            slotProps={{
              htmlInput: { max: todayDateInputValue() },
              input: {
                startAdornment: (
                  <ProfileIcon icon={CalendarMonthOutlinedIcon} />
                ),
              },
            }}
          />
          <TextField
            name="insuranceNumber"
            label="Insurance number"
            value={values.insuranceNumber}
            onChange={handleChange}
            error={Boolean(formatErrors.insuranceNumber)}
            helperText={
              <>
                {formatErrors.insuranceNumber ? (
                  <span>{formatErrors.insuranceNumber}</span>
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
                  <ProfileIcon icon={HealthAndSafetyOutlinedIcon} />
                ),
              },
            }}
          />
        </FieldGrid>
        {message ? (
          <Alert severity={isError ? 'error' : 'success'}>{message}</Alert>
        ) : null}
        <FormActions>
          <Button type="submit" variant="contained" disabled={isSaving}>
            {isSaving
              ? 'Saving personal information'
              : 'Save personal information'}
          </Button>
        </FormActions>
      </ProfileForm>
    </ProfileCard>
  );
}
