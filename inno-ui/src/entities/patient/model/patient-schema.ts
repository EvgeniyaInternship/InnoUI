import { z } from 'zod';
import { optionalFilled } from '@/shared/lib/validation';

const nationalInsuranceNumberPattern =
  /^(?!(?:BG|GB|KN|NK|NT|TN|ZZ))[A-CEGHJ-PR-TW-Z][A-NP-Z](?:\s*\d{2}){3}\s*[A-D]$/i;

const invalidNationalInsuranceNumberMessage =
  'Invalid National Insurance Number format.';

export const nationalInsuranceNumberSchema = z
  .string()
  .trim()
  .regex(nationalInsuranceNumberPattern, invalidNationalInsuranceNumberMessage);

export const nationalInsuranceFieldSchema = optionalFilled(
  z
    .string()
    .regex(
      nationalInsuranceNumberPattern,
      invalidNationalInsuranceNumberMessage,
    ),
);
