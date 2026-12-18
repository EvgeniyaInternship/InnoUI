import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { updateAccountDetails } from '@/entities/account';
import type { Account } from '@/entities/account';
import { saveSignedInAccount } from '@/shared/session/signed-in-account';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import { FieldGrid, WideField } from '@/shared/ui/form-grid/form-grid.styles';
import {
  hasFieldErrors,
  validateAccountDetails,
} from '../model/account-profile';
import { FormActions, ProfileCard, ProfileForm } from './AccountProfile.styles';
import { ProfileField } from './ProfileField';

type AccountFormProps = {
  account: Account;
  onAccountUpdated: (account: SignedInAccount) => void;
};

export function AccountForm({ account, onAccountUpdated }: AccountFormProps) {
  const [values, setValues] = useState(account);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const formatErrors = isSubmitted ? validateAccountDetails(values) : {};
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const name = event.target.name as keyof Account;
    setValues((current) => ({ ...current, [name]: event.target.value }));
    setMessage(null);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setIsSubmitted(true);
    const nextErrors = validateAccountDetails(values);
    if (hasFieldErrors(nextErrors)) {
      return;
    }
    setIsSaving(true);
    setMessage(null);
    void updateAccountDetails(values)
      .then((nextAccount) => {
        saveSignedInAccount(nextAccount);
        onAccountUpdated(nextAccount);
        setIsError(false);
        setMessage('Account updated.');
      })
      .catch((error: unknown) => {
        setIsError(true);
        setMessage(
          error instanceof Error
            ? error.message
            : 'Could not update the account.',
        );
      })
      .finally(() => {
        setIsSaving(false);
      });
  };
  return (
    <ProfileCard variant="outlined">
      <Typography variant="h6" component="h2">
        Account
      </Typography>
      <ProfileForm noValidate onSubmit={handleSubmit}>
        <FieldGrid>
          <WideField>
            <ProfileField
              name="email"
              label="Email"
              type="email"
              value={values.email}
              autoComplete="email"
              error={formatErrors.email}
              icon={EmailOutlinedIcon}
              onChange={handleChange}
            />
          </WideField>
          <WideField>
            <ProfileField
              name="phoneNumber"
              label="Phone number"
              type="tel"
              value={values.phoneNumber}
              autoComplete="tel"
              error={formatErrors.phoneNumber}
              helperText="International format, such as +447911123456."
              icon={PhoneOutlinedIcon}
              onChange={handleChange}
            />
          </WideField>
          <ProfileField
            name="firstName"
            label="First name"
            value={values.firstName}
            autoComplete="given-name"
            icon={PersonOutlinedIcon}
            onChange={handleChange}
          />
          <ProfileField
            name="lastName"
            label="Last name"
            value={values.lastName}
            autoComplete="family-name"
            icon={BadgeOutlinedIcon}
            onChange={handleChange}
          />
          <WideField>
            <ProfileField
              name="middleName"
              label="Middle name"
              value={values.middleName}
              autoComplete="additional-name"
              icon={AccountCircleOutlinedIcon}
              onChange={handleChange}
            />
          </WideField>
        </FieldGrid>
        {message ? (
          <Alert severity={isError ? 'error' : 'success'}>{message}</Alert>
        ) : null}
        <FormActions>
          <Button type="submit" variant="contained" disabled={isSaving}>
            {isSaving ? 'Saving account' : 'Save account'}
          </Button>
        </FormActions>
      </ProfileForm>
    </ProfileCard>
  );
}
