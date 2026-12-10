import { act } from 'react';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppThemeProvider } from './providers/AppThemeProvider';
import { createClinicRoutes } from './router';

const signedInAccount = {
  id: '01a1c5a5-33a0-70ff-a13c-a9e0feba061b',
  phoneNumber: '+10000000000',
  email: 'ada.admin@clinic.test',
  firstName: 'Ada',
  lastName: 'Admin',
  middleName: null,
  createdAt: '2024-01-01T00:00:00Z',
  role: 1,
};

const roots: Root[] = [];

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function installFetch(accountStatus: number): void {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/Account/current')) {
        if (accountStatus === 401) {
          return Promise.resolve(new Response(null, { status: 401 }));
        }
        return Promise.resolve(jsonResponse(signedInAccount));
      }
      return Promise.resolve(
        jsonResponse({
          items: [],
          totalCount: 0,
          totalPages: 0,
          pageNumber: 0,
          pageSize: 9,
        }),
      );
    }),
  );
}

async function renderAt(
  path: string,
): Promise<ReturnType<typeof createMemoryRouter>> {
  const router = createMemoryRouter(createClinicRoutes(), {
    initialEntries: [path],
  });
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
  return router;
}

async function heading(name: string): Promise<HTMLElement> {
  const started = Date.now();
  while (Date.now() - started < 4000) {
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 20);
      });
    });
    const match = [...document.querySelectorAll('h1')].find(
      (item) => item.textContent === name,
    );
    if (match instanceof HTMLElement) {
      return match;
    }
  }
  throw new Error(`Heading "${name}" was not shown.`);
}

beforeEach(() => {
  sessionStorage.clear();
  installFetch(200);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    },
  );
  window.scrollTo = () => undefined;
});

afterEach(() => {
  for (const root of roots) {
    act(() => {
      root.unmount();
    });
  }
  roots.length = 0;
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('clinic routes', () => {
  it('shows a doctor opened directly', async () => {
    const router = await renderAt('/doctors/doctor-1');
    expect(router.state.location.pathname).toBe('/doctors/doctor-1');
    await heading('Doctor');
    expect(document.body.textContent).not.toContain(
      'Filter by office, specialization, and work start date.',
    );
  });

  it('shows a service opened directly', async () => {
    const router = await renderAt('/services/service-1');
    expect(router.state.location.pathname).toBe('/services/service-1');
    await heading('Service');
    expect(document.body.textContent).not.toContain(
      'Filter by title, doctor, price, and whether the service is active.',
    );
  });

  it('sends a signed-out account visit home', async () => {
    installFetch(401);
    const router = await renderAt('/account');
    await heading('How can we help?');
    expect(router.state.location.pathname).toBe('/');
  });

  it('moves back and forward between the doctor catalog and a doctor', async () => {
    const router = await renderAt('/doctors');
    await heading('Doctors');
    await act(async () => {
      await router.navigate('/doctors/doctor-1');
    });
    await heading('Doctor');
    await act(async () => {
      await router.navigate(-1);
    });
    await heading('Doctors');
    await act(async () => {
      await router.navigate(1);
    });
    await heading('Doctor');
    expect(router.state.location.pathname).toBe('/doctors/doctor-1');
  });

  it('moves back and forward between the service catalog and a service', async () => {
    const router = await renderAt('/services');
    await heading('Services');
    await act(async () => {
      await router.navigate('/services/service-1');
    });
    await heading('Service');
    await act(async () => {
      await router.navigate(-1);
    });
    await heading('Services');
    await act(async () => {
      await router.navigate(1);
    });
    await heading('Service');
    expect(router.state.location.pathname).toBe('/services/service-1');
  });
});
