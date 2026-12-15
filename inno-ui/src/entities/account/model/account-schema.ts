import { z } from 'zod';
import { optionalFilled } from '@/shared/lib/validation';

const phoneNumberPattern = /^\+?[1-9]\d{1,14}$/;

const minimumPasswordLength = 8;
const invalidEmailMessage = 'Invalid email format.';
const invalidPhoneNumberMessage = 'Invalid phone number format.';
const passwordMessage = `Password must be at least ${minimumPasswordLength} characters long.`;
const nameMessage = 'First name and last name are required.';

export const emailSchema = z.string().trim().pipe(z.email(invalidEmailMessage));

export const phoneNumberSchema = z
  .string()
  .trim()
  .regex(phoneNumberPattern, invalidPhoneNumberMessage);

export const passwordSchema = z
  .string()
  .min(minimumPasswordLength, passwordMessage);

export const personNameSchema = z.string().trim().min(1, nameMessage);

export const accountContactSchema = z.object({
  email: optionalFilled(z.email(invalidEmailMessage)),
  phoneNumber: optionalFilled(
    z.string().regex(phoneNumberPattern, invalidPhoneNumberMessage),
  ),
});
