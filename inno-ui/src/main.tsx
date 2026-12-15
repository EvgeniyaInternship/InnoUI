import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { releaseMockWorker } from '@/shared/api/mock/api-mode';
import { App } from './app/App';

async function startClinic(): Promise<void> {
  if (import.meta.env.VITE_API_MODE === 'mock') {
    const { startMockApi } = await import('@/shared/api/mock/browser');
    await startMockApi();
  } else {
    await releaseMockWorker();
  }
  createRoot(document.getElementById('root')!, {
    onUncaughtError(error: unknown) {
      console.error(error);
    },
  }).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void startClinic();
