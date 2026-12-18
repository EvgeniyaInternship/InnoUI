import { setupWorker } from 'msw/browser';
import { appointmentHandlers } from './appointments';
import { handlers } from './handlers';

const worker = setupWorker(...handlers, ...appointmentHandlers);

export async function startMockApi(): Promise<void> {
  await worker.start({
    onUnhandledFrame: 'bypass',
    quiet: true,
    serviceWorker: { url: '/mockServiceWorker.js' },
  });
}
