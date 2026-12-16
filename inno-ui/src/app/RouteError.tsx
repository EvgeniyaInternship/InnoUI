import {
  isRouteErrorResponse,
  useLocation,
  useNavigate,
  useRouteError,
} from 'react-router';
import { homePath } from '@/shared/config/routes';
import { ErrorFallback } from '@/shared/ui/error-fallback/ErrorFallback';
import { isChunkLoadError, reloadPage } from './chunk-load-error';
import { PageMain, PageRoot } from './ClinicApp.styles';

export function RouteError() {
  const location = useLocation();
  const navigate = useNavigate();
  const error = useRouteError();
  const detail = isRouteErrorResponse(error)
    ? 'This page is not available. Try again, or go back home.'
    : undefined;
  const retry = (): void => {
    if (isChunkLoadError(error)) {
      reloadPage();
      return;
    }
    void navigate(
      {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash,
      },
      { replace: true, state: { retry: Date.now() } },
    );
  };
  const goHome = (): void => {
    if (location.pathname === homePath) {
      retry();
      return;
    }
    void navigate(homePath);
  };

  return <ErrorFallback detail={detail} onRetry={retry} onHome={goHome} />;
}

export function RootError() {
  return (
    <PageRoot>
      <PageMain>
        <RouteError />
      </PageMain>
    </PageRoot>
  );
}
