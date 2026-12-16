import { lazy, Suspense, useState } from 'react';
import type { ComponentType } from 'react';
import { Outlet } from 'react-router';
import { Bottom } from '@/widgets/bottom/ui/Bottom';
import { Header } from '@/widgets/header/ui/Header';
import { DelayedScrollRestoration } from './scroll-restoration';
import { useClinicSession } from './use-clinic-session';
import { PageMain, PageRoot, PageStatus } from './ClinicApp.styles';
import { ClinicSessionProvider } from '@/shared/session/clinic-session-provider';

type SignInDialogProps = {
  open: boolean;
  onClose: () => void;
};

const SignInDialog: ComponentType<SignInDialogProps> =
  import.meta.env.VITE_API_MODE === 'mock'
    ? lazy(() =>
        import('@/widgets/account-access/ui/SampleSignInDialog').then(
          (module) => ({ default: module.SampleSignInDialog }),
        ),
      )
    : lazy(() =>
        import('@/widgets/account-access/ui/AccountAccessDialog').then(
          (module) => ({ default: module.AccountAccessDialog }),
        ),
      );

export function ClinicApp() {
  const { session, logOut } = useClinicSession();
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [hasOpenedSignIn, setHasOpenedSignIn] = useState(false);
  const openSignIn = (): void => {
    setHasOpenedSignIn(true);
    setIsSignInOpen(true);
  };
  return (
    <ClinicSessionProvider value={session}>
      <PageRoot>
        <Header
          account={session.account}
          onSignIn={openSignIn}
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
        {hasOpenedSignIn ? (
          <Suspense fallback={null}>
            <SignInDialog
              open={isSignInOpen}
              onClose={() => setIsSignInOpen(false)}
            />
          </Suspense>
        ) : null}
      </PageRoot>
    </ClinicSessionProvider>
  );
}
