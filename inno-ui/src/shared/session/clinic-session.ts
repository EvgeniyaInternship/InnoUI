import { createContext, useContext } from 'react';
import type { SignedInAccount } from './signed-in-account';

export type ClinicSession = {
  account: SignedInAccount | null;
  isSessionReady: boolean;
  updateAccount: (account: SignedInAccount) => void;
  logOut: () => void;
};

export const ClinicSessionContext = createContext<ClinicSession | null>(null);

export function useClinicSession(): ClinicSession {
  const session = useContext(ClinicSessionContext);
  if (session === null) {
    throw new Error(
      'useClinicSession must be used inside ClinicSessionProvider.',
    );
  }
  return session;
}
