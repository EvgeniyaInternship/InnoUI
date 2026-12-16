import { act } from 'react';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, it, vi } from 'vitest';
import { AppThemeProvider } from '@/app/providers/AppThemeProvider';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import { loadDoctors } from '@/entities/doctor';
import { loadOffices } from '@/entities/office';
import { loadSpecializations } from '@/entities/specialization';
import { DoctorCatalog } from './DoctorCatalog';

vi.mock('@/entities/doctor', async () => {
  const actual =
    await vi.importActual<typeof import('@/entities/doctor')>(
      '@/entities/doctor',
    );
  return {
    ...actual,
    loadDoctors: vi.fn(),
  };
});

vi.mock('@/entities/office', async () => {
  const actual =
    await vi.importActual<typeof import('@/entities/office')>(
      '@/entities/office',
    );
  return {
    ...actual,
    loadOffices: vi.fn(),
  };
});

vi.mock('@/entities/specialization', async () => {
  const actual = await vi.importActual<
    typeof import('@/entities/specialization')
  >('@/entities/specialization');
  return {
    ...actual,
    loadSpecializations: vi.fn(),
  };
});

const admin: SignedInAccount = {
  firstName: 'Ada',
  middleName: null,
  lastName: 'Admin',
  role: 1,
};

const office = {
  id: '11111111-1111-4111-8111-111111111111',
  title: 'Cardiology',
  description: null,
};

const roots: Root[] = [];

async function shown(text: string): Promise<void> {
  const started = Date.now();
  while (Date.now() - started < 4000) {
    if (document.body.textContent?.includes(text)) {
      return;
    }
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 20);
      });
    });
  }
  throw new Error(`"${text}" was not shown.`);
}

async function retried(): Promise<void> {
  const started = Date.now();
  while (Date.now() - started < 4000) {
    if (vi.mocked(loadOffices).mock.calls.length >= 2) {
      return;
    }
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 20);
      });
    });
  }
  throw new Error('Lookup was not retried.');
}

async function hidden(text: string): Promise<void> {
  const started = Date.now();
  while (Date.now() - started < 4000) {
    if (!document.body.textContent?.includes(text)) {
      return;
    }
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 20);
      });
    });
  }
  throw new Error(`"${text}" was still shown.`);
}

async function clickButton(name: string): Promise<void> {
  const button = [...document.querySelectorAll('button')].find((item) =>
    item.textContent?.includes(name),
  );
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`Button "${name}" was not shown.`);
  }
  await act(async () => {
    button.click();
  });
}

beforeEach(() => {
  vi.mocked(loadDoctors).mockResolvedValue({
    items: [],
    totalPages: 0,
    pageNumber: 0,
  });
  vi.mocked(loadSpecializations).mockResolvedValue([office]);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  for (const root of roots) {
    act(() => {
      root.unmount();
    });
  }
  roots.length = 0;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function mountCatalog(): Promise<void> {
  const router = createMemoryRouter(
    [{ path: '/', element: <DoctorCatalog account={admin} /> }],
    { initialEntries: ['/'] },
  );
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);
  await act(async () => {
    root.render(
      <AppThemeProvider>
        <RouterProvider router={router} />
      </AppThemeProvider>,
    );
  });
}

describe('doctor catalog lookups', () => {
  it('retries a failed lookup from the error message', async () => {
    vi.mocked(loadOffices)
      .mockRejectedValueOnce(new Error('Could not load offices.'))
      .mockResolvedValueOnce([office]);
    await mountCatalog();
    await shown('Could not load offices.');
    await clickButton('Try again');
    await retried();
    await hidden('Could not load offices.');
  });

  it('retries a failed lookup when the create dialog opens again', async () => {
    vi.mocked(loadOffices)
      .mockRejectedValueOnce(new Error('Could not load offices.'))
      .mockResolvedValueOnce([office]);
    await mountCatalog();
    await shown('Could not load offices.');
    await clickButton('Create doctor');
    await retried();
    await hidden('Could not load offices.');
  });
});
