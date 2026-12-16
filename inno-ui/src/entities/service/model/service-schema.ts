import { z } from 'zod';

export const servicePriceSchema = z.number().nonnegative();
