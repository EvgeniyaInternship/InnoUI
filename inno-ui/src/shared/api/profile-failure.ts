import type { HttpResult } from '@/shared/api/http-client';

export function profileFailureMessage<T>(
  result: HttpResult<T>,
  fallback: string,
): string {
  if (result.message.length > 0 && result.message !== fallback) {
    return result.message;
  }
  if (result.status === 401) {
    return 'Sign in to manage this account.';
  }
  if (result.status === 403) {
    return 'You cannot change this account.';
  }
  return fallback;
}
