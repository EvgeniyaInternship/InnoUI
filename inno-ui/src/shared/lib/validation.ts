import { z } from 'zod';

const phoneNumberPattern = /^\+?[1-9]\d{1,14}$/;
const nationalInsuranceNumberPattern =
  /^(?!(?:BG|GB|KN|NK|NT|TN|ZZ))[A-CEGHJ-PR-TW-Z][A-NP-Z](?:\s*\d{2}){3}\s*[A-D]$/i;

export const minimumPasswordLength = 8;

const invalidEmailMessage = 'Invalid email format.';
const invalidPhoneNumberMessage = 'Invalid phone number format.';
const invalidNationalInsuranceNumberMessage =
  'Invalid National Insurance Number format.';
const passwordMessage = `Password must be at least ${minimumPasswordLength} characters long.`;
const nameMessage = 'First name and last name are required.';

function optionalFilled(schema: z.ZodType<string, string>) {
  return z
    .string()
    .trim()
    .pipe(z.union([z.literal(''), schema]));
}

export const emailSchema = z.string().trim().pipe(z.email(invalidEmailMessage));

export const phoneNumberSchema = z
  .string()
  .trim()
  .regex(phoneNumberPattern, invalidPhoneNumberMessage);

export const nationalInsuranceNumberSchema = z
  .string()
  .trim()
  .regex(nationalInsuranceNumberPattern, invalidNationalInsuranceNumberMessage);

export const guidSchema = z.string().trim().pipe(z.guid());

export const passwordSchema = z
  .string()
  .min(minimumPasswordLength, passwordMessage);

export const zeroOrGreaterSchema = z.number().nonnegative();

export const accountContactSchema = z.object({
  email: optionalFilled(z.email(invalidEmailMessage)),
  phoneNumber: optionalFilled(
    z.string().regex(phoneNumberPattern, invalidPhoneNumberMessage),
  ),
});

export const nationalInsuranceFieldSchema = optionalFilled(
  z
    .string()
    .regex(
      nationalInsuranceNumberPattern,
      invalidNationalInsuranceNumberMessage,
    ),
);

export const createDoctorSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: z.string().trim().min(1, nameMessage),
  lastName: z.string().trim().min(1, nameMessage),
  phoneNumber: phoneNumberSchema,
});

export function firstIssueMessage(
  schema: z.ZodType,
  value: unknown,
): string | null {
  const parsed = schema.safeParse(value);
  if (parsed.success) {
    return null;
  }
  return parsed.error.issues[0]?.message ?? null;
}

export function fieldIssueMessages(
  schema: z.ZodType,
  value: unknown,
): ReadonlyMap<string, string> {
  const parsed = schema.safeParse(value);
  const messages = new Map<string, string>();
  if (parsed.success) {
    return messages;
  }
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (typeof field !== 'string' || messages.has(field)) {
      continue;
    }
    messages.set(field, issue.message);
  }
  return messages;
}
