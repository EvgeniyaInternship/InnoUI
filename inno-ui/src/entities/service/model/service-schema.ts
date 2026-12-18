import { nonnegative, number } from 'zod/mini';

export const servicePriceSchema = number().check(nonnegative());
