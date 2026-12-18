import { guid, literal, pipe, string, trim, union } from 'zod/mini';
import type { ZodMiniType } from 'zod/mini';

type ParsedIssue = {
  message: string;
  path: readonly PropertyKey[];
};

type SafeSchema = {
  safeParse: (value: unknown) => {
    success: boolean;
    error?: {
      issues: readonly ParsedIssue[];
    };
  };
};

export const guidSchema = string().check(trim(), guid());

export function optionalFilled(schema: ZodMiniType<string, string>) {
  return pipe(string().check(trim()), union([literal(''), schema]));
}

export function firstIssueMessage(
  schema: SafeSchema,
  value: unknown,
): string | null {
  const parsed = schema.safeParse(value);
  if (parsed.success) {
    return null;
  }
  return parsed.error?.issues[0]?.message ?? null;
}

export function fieldIssueMessages(
  schema: SafeSchema,
  value: unknown,
): ReadonlyMap<string, string> {
  const parsed = schema.safeParse(value);
  const messages = new Map<string, string>();
  if (parsed.success) {
    return messages;
  }
  for (const issue of parsed.error?.issues ?? []) {
    const field = issue.path[0];
    if (typeof field !== 'string' || messages.has(field)) {
      continue;
    }
    messages.set(field, issue.message);
  }
  return messages;
}
