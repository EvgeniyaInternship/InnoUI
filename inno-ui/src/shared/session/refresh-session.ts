import { authRefreshUrl } from '@/shared/config/auth';
import { signedInAccountStorageKey } from './session-storage-key';

export const sessionRefreshIntervalMs = 4 * 60 * 1000;

export type SessionRefreshResult = 'renewed' | 'rejected' | 'unavailable';

type RejectedSessionListener = () => void;

let pendingRefresh: Promise<SessionRefreshResult> | null = null;
let refreshTokenRejected = false;
const rejectedSessionListeners = new Set<RejectedSessionListener>();

export function hasStoredSession(): boolean {
  try {
    return sessionStorage.getItem(signedInAccountStorageKey) !== null;
  } catch {
    return false;
  }
}

export function subscribeToRejectedSession(
  listener: RejectedSessionListener,
): () => void {
  rejectedSessionListeners.add(listener);
  return () => {
    rejectedSessionListeners.delete(listener);
  };
}

export function refreshSignedInSession(): Promise<SessionRefreshResult> {
  if (refreshTokenRejected) {
    clearRejectedSession();
    return Promise.resolve('rejected');
  }
  if (!hasStoredSession()) {
    return Promise.resolve('unavailable');
  }
  if (pendingRefresh !== null) {
    return pendingRefresh;
  }
  pendingRefresh = requestRefresh().finally(() => {
    pendingRefresh = null;
  });
  return pendingRefresh;
}

async function requestRefresh(): Promise<SessionRefreshResult> {
  try {
    const response = await fetch(authRefreshUrl, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
    if (response.ok) {
      return 'renewed';
    }
    const problem = await readProblemText(response);
    if (isDefinitiveTokenRejection(response.status, problem)) {
      clearRejectedSession();
      return 'rejected';
    }
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

function isDefinitiveTokenRejection(status: number, problem: string): boolean {
  const text = problem.toLowerCase();
  if (
    text.includes('invalidgrant') ||
    text.includes('invalid_grant') ||
    text.includes('invalid grant')
  ) {
    return true;
  }
  return status === 400 || status === 401 || status === 403;
}

async function readProblemText(response: Response): Promise<string> {
  try {
    const text = await response.text();
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== 'object' || parsed === null) {
      return text;
    }
    const record = parsed as Record<string, unknown>;
    return [record.type, record.title, record.detail]
      .filter((item) => typeof item === 'string')
      .join(' ');
  } catch {
    return '';
  }
}

function clearRejectedSession(): void {
  refreshTokenRejected = true;
  forgetStoredSession();
  notifyRejectedSession();
}

function forgetStoredSession(): void {
  try {
    sessionStorage.removeItem(signedInAccountStorageKey);
  } catch {
    return;
  }
}

function notifyRejectedSession(): void {
  for (const listener of rejectedSessionListeners) {
    listener();
  }
}
