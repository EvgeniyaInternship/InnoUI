import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { releaseMockWorker } from '@/shared/api/mock/api-mode';
import { homePath } from '@/shared/config/routes';
import { ErrorFallback } from '@/shared/ui/error-fallback/ErrorFallback';
import { App } from './App';
import { PageMain, PageRoot } from './ClinicApp.styles';
import { reloadPage } from './chunk-load-error';
import { AppThemeProvider } from './providers/AppThemeProvider';

export async function startClinic(root: HTMLElement): Promise<void> {
  try {
    await prepareClinicApi();
  } catch (error) {
    console.error(error);
    mount(root, recoveryScreen());
    return;
  }
  mount(
    root,
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

async function prepareClinicApi(): Promise<void> {
  if (import.meta.env.VITE_API_MODE === 'mock') {
    const { startMockApi } = await import('@/shared/api/mock/browser');
    await startMockApi();
    return;
  }
  await releaseMockWorker();
}

function mount(root: HTMLElement, node: ReactNode): void {
  createRoot(root, {
    onUncaughtError(error: unknown) {
      console.error(error);
    },
  }).render(node);
}

function recoveryScreen(): ReactNode {
  return (
    <StrictMode>
      <AppThemeProvider>
        <PageRoot>
          <PageMain>
            <ErrorFallback onRetry={reloadPage} onHome={leaveFailedStartup} />
          </PageMain>
        </PageRoot>
      </AppThemeProvider>
    </StrictMode>
  );
}

function leaveFailedStartup(): void {
  if (window.location.pathname === homePath) {
    reloadPage();
    return;
  }
  window.location.assign(homePath);
}
