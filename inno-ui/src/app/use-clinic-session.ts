import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { authLogoutUrl } from '@/shared/config/auth';
import { homePath } from '@/shared/config/routes';
import {
  isMockApiEnabled,
  signOutMockVisitor,
} from '@/shared/api/mock/api-mode';
import {
  refreshSignedInSession,
  sessionRefreshIntervalMs,
  subscribeToRejectedSession,
} from '@/shared/session/refresh-session';
import {
  clearSignedInAccount,
  loadSignedInAccount,
  readSignedInAccount,
} from '@/shared/session/signed-in-account';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import type { ClinicSession } from '@/shared/session/clinic-session';

export function useClinicSession(): {
  session: ClinicSession;
  logOut: () => void;
} {
  const navigate = useNavigate();
  const [isSessionReady, setIsSessionReady] = useState(false);
  const [account, setAccount] = useState<SignedInAccount | null>(
    readSignedInAccount,
  );
  useEffect(
    () =>
      subscribeToRejectedSession(() => {
        setAccount(null);
      }),
    [],
  );
  useEffect(() => {
    if (account === null) {
      return;
    }
    const renew = (): void => {
      void refreshSignedInSession();
    };
    renew();
    const timer = window.setInterval(renew, sessionRefreshIntervalMs);
    const renewWhenVisible = (): void => {
      if (document.visibilityState === 'visible') {
        renew();
      }
    };
    document.addEventListener('visibilitychange', renewWhenVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', renewWhenVisible);
    };
  }, [account]);
  useEffect(() => {
    let isCurrent = true;
    void loadSignedInAccount().then((nextAccount) => {
      if (!isCurrent) {
        return;
      }
      setAccount(nextAccount);
      setIsSessionReady(true);
    });
    return () => {
      isCurrent = false;
    };
  }, []);
  const updateAccount = useCallback((nextAccount: SignedInAccount): void => {
    setAccount(nextAccount);
  }, []);
  const logOut = useCallback((): void => {
    if (isMockApiEnabled()) {
      signOutMockVisitor();
      setAccount(null);
      void navigate(homePath);
      return;
    }
    clearSignedInAccount();
    setAccount(null);
    void navigate(homePath);
    window.location.assign(authLogoutUrl);
  }, [navigate]);
  const session = useMemo(
    (): ClinicSession => ({
      account,
      isSessionReady,
      updateAccount,
      logOut,
    }),
    [account, isSessionReady, logOut, updateAccount],
  );
  return { session, logOut };
}
