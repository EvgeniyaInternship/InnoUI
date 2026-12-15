import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('@/shared/api/mock/api-mode', () => ({
  releaseMockWorker: vi.fn(),
}));

vi.mock('@/shared/api/mock/browser', () => ({
  startMockApi: vi.fn(),
}));

import { releaseMockWorker } from '@/shared/api/mock/api-mode';
import { startMockApi } from '@/shared/api/mock/browser';
import { startClinic } from './bootstrap';

const containers: HTMLElement[] = [];

beforeEach(() => {
  vi.stubEnv('VITE_API_MODE', '');
  vi.mocked(releaseMockWorker).mockReset();
  vi.mocked(startMockApi).mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  for (const container of containers) {
    container.remove();
  }
  containers.length = 0;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('clinic startup', () => {
  it('shows a recovery screen when the leftover worker cannot be removed', async () => {
    vi.mocked(releaseMockWorker).mockRejectedValue(new Error('cleanup'));
    const container = document.createElement('div');
    document.body.append(container);
    containers.push(container);
    await act(async () => {
      await startClinic(container);
    });
    expect(container.textContent).toContain('This page could not be shown.');
    expect(startMockApi).not.toHaveBeenCalled();
  });

  it('shows a recovery screen when the sample worker does not start', async () => {
    vi.stubEnv('VITE_API_MODE', 'mock');
    vi.mocked(startMockApi).mockRejectedValue(new Error('msw'));
    const container = document.createElement('div');
    document.body.append(container);
    containers.push(container);
    await act(async () => {
      await startClinic(container);
    });
    expect(container.textContent).toContain('This page could not be shown.');
    expect(releaseMockWorker).not.toHaveBeenCalled();
  });
});
