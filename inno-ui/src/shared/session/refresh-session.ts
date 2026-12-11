import { authRefreshUrl } from '@/shared/config/auth';
import { signedInAccountStorageKey } from './session-storage-key';

export const sessionRefreshIntervalMs = 4 * 60 * 1000;

let pendingRefresh: Promise<boolean> | null = null;

export function hasStoredSession(): boolean {
  try {
    return sessionStorage.getItem(signedInAccountStorageKey) !== null;
  } catch {
    return false;
  }
}

export function refreshSignedInSession(): Promise<boolean> {
  if (pendingRefresh !== null) {
    return pendingRefresh;
  }
  pendingRefresh = requestRefresh().finally(() => {
    pendingRefresh = null;
  });
  return pendingRefresh;
}

async function requestRefresh(): Promise<boolean> {
  try {
    const response = await fetch(authRefreshUrl, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
    return response.ok;
  } catch {
    return false;
  }
}
