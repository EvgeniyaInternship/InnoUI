import type { ReactNode } from 'react';
import { ClinicSessionContext, type ClinicSession } from './clinic-session';

type ClinicSessionProviderProps = {
  value: ClinicSession;
  children: ReactNode;
};

export function ClinicSessionProvider({
  value,
  children,
}: ClinicSessionProviderProps) {
  return (
    <ClinicSessionContext.Provider value={value}>
      {children}
    </ClinicSessionContext.Provider>
  );
}
