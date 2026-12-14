import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { homePath } from '@/shared/config/routes';
import { authLogoutUrl } from '@/shared/config/auth';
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
import { ClinicSessionProvider } from '@/shared/session/clinic-session-provider';
import { AccountAccessDialog } from '@/widgets/account-access/ui/AccountAccessDialog';
import { SampleSignInDialog } from '@/widgets/account-access/ui/SampleSignInDialog';
import { Bottom } from '@/widgets/bottom/ui/Bottom';
import { Header } from '@/widgets/header/ui/Header';
import { PageMain, PageRoot, PageStatus } from './ClinicApp.styles';

export function ClinicApp() {
  const navigate = useNavigate();
  const [isAccountAccessOpen, setIsAccountAccessOpen] = useState(false);
  const [isSampleSignInOpen, setIsSampleSignInOpen] = useState(false);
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

  return (
    <ClinicSessionProvider value={session}>
      <PageRoot>
        <Header
          account={account}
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

const scrollStorageKey = 'react-router-scroll-positions';

function DelayedScrollRestoration() {
  const location = useLocation();
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = 'auto';
    };
  }, []);
  useEffect(() => {
    const savePosition = (): void => {
      writeScrollPosition(location.key, window.scrollY);
    };
    window.addEventListener('pagehide', savePosition);
    return () => {
      window.removeEventListener('pagehide', savePosition);
    };
  }, [location.key]);
  useLayoutEffect(() => {
    const saved = readScrollPositions()[location.key];
    let didRestore = false;
    let isCurrent = true;
    let isApplyingScroll = false;
    const cancelRestore = (): void => {
      if (!isApplyingScroll) {
        didRestore = true;
      }
    };
    const applyScroll = (top: number): void => {
      isApplyingScroll = true;
      window.scrollTo(0, top);
      window.requestAnimationFrame(() => {
        isApplyingScroll = false;
      });
    };
    const tryRestore = (): void => {
      if (!isCurrent || didRestore) {
        return;
      }
      if (saved === undefined) {
        applyScroll(0);
        didRestore = true;
        return;
      }
      const isLoading =
        document.querySelector('[data-page-status="loading"]') !== null;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (isLoading || (saved > 0 && maxScroll + 1 < saved)) {
        return;
      }
      applyScroll(saved);
      didRestore = true;
    };
    tryRestore();
    window.addEventListener('scroll', cancelRestore);
    const observer = new ResizeObserver(tryRestore);
    observer.observe(document.documentElement);
    const outlet = document.querySelector('[data-outlet]');
    const mutations = new MutationObserver(tryRestore);
    if (outlet !== null) {
      mutations.observe(outlet, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }
    return () => {
      isCurrent = false;
      window.removeEventListener('scroll', cancelRestore);
      observer.disconnect();
      mutations.disconnect();
      writeScrollPosition(location.key, window.scrollY);
    };
  }, [location.key]);
  return null;
}

function readScrollPositions(): Record<string, number> {
  try {
    const stored = sessionStorage.getItem(scrollStorageKey);
    if (stored === null) {
      return {};
    }
    const parsed: unknown = JSON.parse(stored);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {};
    }
    const positions: Record<string, number> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        positions[key] = value;
      }
    }
    return positions;
  } catch {
    return {};
  }
}

function writeScrollPosition(key: string, position: number): void {
  try {
    const positions = readScrollPositions();
    positions[key] = position;
    sessionStorage.setItem(scrollStorageKey, JSON.stringify(positions));
  } catch {
    return;
  }
}
