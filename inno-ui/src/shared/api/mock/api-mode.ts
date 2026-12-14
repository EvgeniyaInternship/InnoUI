import { clearSignedInAccount } from '@/shared/session/signed-in-account';

const mockSignedOutKey = 'clinic.mockSignedOut';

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

export function signInMockVisitor(): void {
  try {
    sessionStorage.removeItem(mockSignedOutKey);
  } catch {
    // The next account request still decides the session.
  }
}

export function signOutMockVisitor(): void {
  try {
    sessionStorage.setItem(mockSignedOutKey, '1');
  } catch {
    // Clearing the stored account still signs the header out.
  }
  clearSignedInAccount();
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
