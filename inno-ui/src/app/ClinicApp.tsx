import { Suspense, useState } from 'react';
import { Outlet } from 'react-router';
import { isMockApiEnabled } from '@/shared/api/mock/api-mode';
import { AccountAccessDialog } from '@/widgets/account-access/ui/AccountAccessDialog';
import { SampleSignInDialog } from '@/widgets/account-access/ui/SampleSignInDialog';
import { Bottom } from '@/widgets/bottom/ui/Bottom';
import { Header } from '@/widgets/header/ui/Header';
import { DelayedScrollRestoration } from './scroll-restoration';
import { useClinicSession } from './use-clinic-session';
import { PageMain, PageRoot, PageStatus } from './ClinicApp.styles';
import { ClinicSessionProvider } from '@/shared/session/clinic-session-provider';

export function ClinicApp() {
  const { session, logOut } = useClinicSession();
  const [isAccountAccessOpen, setIsAccountAccessOpen] = useState(false);
  const [isSampleSignInOpen, setIsSampleSignInOpen] = useState(false);
  return (
    <ClinicSessionProvider value={session}>
      <PageRoot>
        <Header
          account={session.account}
          onSignIn={() => {
            if (isMockApiEnabled()) {
              setIsSampleSignInOpen(true);
              return;
            }
            setIsAccountAccessOpen(true);
          }}
          onLogout={logOut}
        />
        <PageMain data-outlet="">
          <Suspense
            fallback={
              <PageStatus data-page-status="loading">Loading</PageStatus>
            }
          >
            <Outlet />
          </Suspense>
        </PageMain>
        <Bottom />
        <DelayedScrollRestoration />
        <AccountAccessDialog
          open={isAccountAccessOpen}
          onClose={() => setIsAccountAccessOpen(false)}
        />
        <SampleSignInDialog
          open={isSampleSignInOpen}
          onClose={() => setIsSampleSignInOpen(false)}
        />
      </PageRoot>
    </ClinicSessionProvider>
  );
}
