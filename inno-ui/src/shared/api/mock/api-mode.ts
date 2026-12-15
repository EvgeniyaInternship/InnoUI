import { clearSignedInAccount } from '@/shared/session/signed-in-account';

const mockSignedOutKey = 'clinic.mockSignedOut';
const mockAccountKey = 'clinic.mockAccountId';

export function isMockApiEnabled(): boolean {
  return import.meta.env.VITE_API_MODE === 'mock';
}

export function isMockVisitorSignedOut(): boolean {
  try {
    return sessionStorage.getItem(mockSignedOutKey) === '1';
  } catch {
    return false;
  }
}

export function readMockAccountId(): string | null {
  try {
    const accountId = sessionStorage.getItem(mockAccountKey);
    return accountId !== null && accountId.length > 0 ? accountId : null;
  } catch {
    return null;
  }
}

export function signInMockVisitor(accountId: string): void {
  try {
    sessionStorage.setItem(mockAccountKey, accountId);
    sessionStorage.removeItem(mockSignedOutKey);
  } catch {
    return;
  }
}

export function signOutMockVisitor(): void {
  clearSignedInAccount();
  try {
    sessionStorage.removeItem(mockAccountKey);
    sessionStorage.setItem(mockSignedOutKey, '1');
  } catch {
    return;
  }
}

export async function releaseMockWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) {
    return;
  }
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations
      .filter((registration) => {
        const scriptUrl =
          registration.active?.scriptURL ??
          registration.waiting?.scriptURL ??
          registration.installing?.scriptURL ??
          '';
        return scriptUrl.includes('mockServiceWorker');
      })
      .map((registration) => registration.unregister()),
  );
}
