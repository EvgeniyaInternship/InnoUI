import { email, minLength, object, regex, string, trim } from 'zod/mini';
import { optionalFilled } from '@/shared/lib/validation';

const phoneNumberPattern = /^\+?[1-9]\d{1,14}$/;

const minimumPasswordLength = 8;
const invalidEmailMessage = 'Invalid email format.';
const invalidPhoneNumberMessage = 'Invalid phone number format.';
const passwordMessage = `Password must be at least ${minimumPasswordLength} characters long.`;
const nameMessage = 'First name and last name are required.';

export const emailSchema = string().check(trim(), email(invalidEmailMessage));

export const phoneNumberSchema = string().check(
  trim(),
  regex(phoneNumberPattern, invalidPhoneNumberMessage),
);

export const passwordSchema = string().check(
  minLength(minimumPasswordLength, passwordMessage),
);

export const personNameSchema = string().check(
  trim(),
  minLength(1, nameMessage),
);

export const accountContactSchema = object({
  email: optionalFilled(email(invalidEmailMessage)),
  phoneNumber: optionalFilled(
    string().check(regex(phoneNumberPattern, invalidPhoneNumberMessage)),
  ),
});
