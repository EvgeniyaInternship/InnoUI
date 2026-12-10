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
    const tryRestore = (): void => {
      if (!isCurrent || didRestore) {
        return;
      }
      if (saved === undefined) {
        window.scrollTo(0, 0);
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
      window.scrollTo(0, saved);
      didRestore = true;
    };
    tryRestore();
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
  const positions = readScrollPositions();
  positions[key] = position;
  sessionStorage.setItem(scrollStorageKey, JSON.stringify(positions));
}
