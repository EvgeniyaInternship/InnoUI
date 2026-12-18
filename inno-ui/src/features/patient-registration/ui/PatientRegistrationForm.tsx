import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogTitle from '@mui/material/DialogTitle';
import { registerPatient } from '../api/register-patient';
import {
  emptyPatientRegistration,
  hasPatientRegistrationErrors,
  validatePatientRegistration,
} from '../model/patient-registration';
import type { PatientRegistrationValues } from '../model/patient-registration';
import {
  FormContent,
  RegistrationForm,
  RequiredNote,
} from './PatientRegistrationForm.styles';
import { RegistrationFields } from './RegistrationFields';

type PatientRegistrationFormProps = {
  onCancel: () => void;
  onRegistered: () => void;
};

const formId = 'patient-registration-form';

export function PatientRegistrationForm({
  onCancel,
  onRegistered,
}: PatientRegistrationFormProps) {
  const [values, setValues] = useState(emptyPatientRegistration);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const formatErrors = isSubmitted ? validatePatientRegistration(values) : {};
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const name = event.target.name as keyof PatientRegistrationValues;
    const value = event.target.value;
    setValues((current) => ({ ...current, [name]: value }));
    setSubmitError(null);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setIsSubmitted(true);
    const nextErrors = validatePatientRegistration(values);
    if (hasPatientRegistrationErrors(nextErrors)) {
      return;
    }
    setSubmitError(null);
    setIsSubmitting(true);
    void registerPatient(values)
      .then(() => {
        onRegistered();
      })
      .catch((error: unknown) => {
        setSubmitError(
          error instanceof Error ? error.message : 'Registration failed.',
        );
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };
  return (
    <>
      <DialogTitle>Create an account</DialogTitle>
      <FormContent>
        <RegistrationForm id={formId} noValidate onSubmit={handleSubmit}>
          <RequiredNote>* required</RequiredNote>
          <RegistrationFields
            values={values}
            errors={formatErrors}
            onChange={handleChange}
          />
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}
        </RegistrationForm>
      </FormContent>
      <DialogActions>
        <Button
          type="button"
          startIcon={<ArrowBackOutlinedIcon />}
          onClick={onCancel}
        >
          Back
        </Button>
        <Button
          type="submit"
          form={formId}
          variant="contained"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating account' : 'Create account'}
        </Button>
      </DialogActions>
    </>
  );
}
