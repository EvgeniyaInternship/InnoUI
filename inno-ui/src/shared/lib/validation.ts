import { z } from 'zod';

export const guidSchema = z.string().trim().pipe(z.guid());

export function optionalFilled(schema: z.ZodType<string, string>) {
  return z
    .string()
    .trim()
    .pipe(z.union([z.literal(''), schema]));
}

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
