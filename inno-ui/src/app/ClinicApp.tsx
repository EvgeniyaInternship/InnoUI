import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, ScrollRestoration, useNavigate } from 'react-router';
import { homePath } from '@/shared/config/routes';
import { authLogoutUrl } from '@/shared/config/auth';
import {
  clearSignedInAccount,
  loadSignedInAccount,
  readSignedInAccount,
} from '@/shared/session/signed-in-account';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import type { ClinicSession } from '@/shared/session/clinic-session';
import { ClinicSessionProvider } from '@/shared/session/clinic-session-provider';
import { AccountAccessDialog } from '@/widgets/account-access/ui/AccountAccessDialog';
import { Bottom } from '@/widgets/bottom/ui/Bottom';
import { Header } from '@/widgets/header/ui/Header';
import { PageMain, PageRoot, PageStatus } from './ClinicApp.styles';

export function ClinicApp() {
  const navigate = useNavigate();
  const [isAccountAccessOpen, setIsAccountAccessOpen] = useState(false);
  const [isSessionReady, setIsSessionReady] = useState(false);
  const [account, setAccount] = useState<SignedInAccount | null>(
    readSignedInAccount,
  );

  useEffect(() => {
    let isCurrent = true;
    void loadSignedInAccount().then((nextAccount) => {
      if (!isCurrent) {
        return;
      }
      if (nextAccount !== null) {
        setAccount(nextAccount);
      }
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

  return (
    <ClinicSessionProvider value={session}>
      <PageRoot>
        <Header
          account={account}
          onSignIn={() => setIsAccountAccessOpen(true)}
          onLogout={logOut}
        />
        <PageMain>
          <Suspense fallback={<PageStatus>Loading</PageStatus>}>
            <Outlet />
          </Suspense>
        </PageMain>
        <Bottom />
        <ScrollRestoration />
        <AccountAccessDialog
          open={isAccountAccessOpen}
          onClose={() => setIsAccountAccessOpen(false)}
        />
      </PageRoot>
    </ClinicSessionProvider>
  );
}
