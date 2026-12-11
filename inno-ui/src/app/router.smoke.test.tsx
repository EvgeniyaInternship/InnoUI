import { act } from 'react';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import {
  createBrowserRouter,
  createMemoryRouter,
  RouterProvider,
} from 'react-router';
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

const doctorRecord = {
  id: 'doctor-1',
  accountId: 'account-1',
  birthDate: '1990-01-02',
  workStartDate: '2020-03-04',
  officeId: 'office-1',
  specializationId: 'spec-1',
};

const doctorAccount = {
  firstName: 'Dan',
  lastName: 'Miller',
  middleName: null,
  email: 'dan.miller@clinic.test',
  phoneNumber: '+447911123456',
  role: 3,
};

const serviceRecord = {
  id: 'service-1',
  title: 'Annual checkup',
  description: 'A routine visit.',
  price: 40,
  isActive: true,
  doctorId: 'doctor-1',
};

const doctorName = 'Dan Miller';
const serviceName = 'Annual checkup';

const roots: Root[] = [];
const routers: Array<{ dispose: () => void }> = [];

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function pageOf(items: readonly unknown[]): unknown {
  return {
    items,
    totalCount: items.length,
    totalPages: items.length === 0 ? 0 : 1,
    pageNumber: 0,
    pageSize: 100,
  };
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
      if (url.includes('/Doctor/doctor-1')) {
        return Promise.resolve(jsonResponse(doctorRecord));
      }
      if (url.includes('/profiles/Doctor')) {
        return Promise.resolve(jsonResponse(pageOf([doctorRecord])));
      }
      if (url.includes('/Account/account-1')) {
        return Promise.resolve(jsonResponse(doctorAccount));
      }
      if (url.includes('/Service/service-1')) {
        return Promise.resolve(jsonResponse(serviceRecord));
      }
      if (url.includes('/facility/Service')) {
        return Promise.resolve(jsonResponse(pageOf([serviceRecord])));
      }
      return Promise.resolve(jsonResponse(pageOf([])));
    }),
  );
}

async function mountRouter(
  router: ReturnType<typeof createMemoryRouter>,
): Promise<void> {
  routers.push(router);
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

async function renderAt(
  path: string,
): Promise<ReturnType<typeof createMemoryRouter>> {
  const router = createMemoryRouter(createClinicRoutes(), {
    initialEntries: [path],
  });
  await mountRouter(router);
  return router;
}

async function renderInBrowser(
  path: string,
): Promise<ReturnType<typeof createBrowserRouter>> {
  window.history.pushState({}, '', path);
  const router = createBrowserRouter(createClinicRoutes());
  await mountRouter(router);
  return router;
}

function unmountApp(): void {
  for (const root of roots) {
    act(() => {
      root.unmount();
    });
  }
  roots.length = 0;
  for (const router of routers) {
    router.dispose();
  }
  routers.length = 0;
  document.body.replaceChildren();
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
  unmountApp();
  window.history.pushState({}, '', '/');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('clinic routes', () => {
  it('shows a doctor opened directly', async () => {
    const router = await renderAt('/doctors/doctor-1');
    expect(router.state.location.pathname).toBe('/doctors/doctor-1');
    await heading(doctorName);
    expect(document.body.textContent).not.toContain(
      'Filter by office, specialization, and work start date.',
    );
  });

  it('shows a service opened directly', async () => {
    const router = await renderAt('/services/service-1');
    expect(router.state.location.pathname).toBe('/services/service-1');
    await heading(serviceName);
    expect(document.body.textContent).toContain(doctorName);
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
    await heading(doctorName);
    await act(async () => {
      await router.navigate(-1);
    });
    await heading('Doctors');
    await act(async () => {
      await router.navigate(1);
    });
    await heading(doctorName);
    expect(router.state.location.pathname).toBe('/doctors/doctor-1');
  });

  it('moves back and forward between the service catalog and a service', async () => {
    const router = await renderAt('/services');
    await heading('Services');
    await act(async () => {
      await router.navigate('/services/service-1');
    });
    await heading(serviceName);
    await act(async () => {
      await router.navigate(-1);
    });
    await heading('Services');
    await act(async () => {
      await router.navigate(1);
    });
    await heading(serviceName);
    expect(router.state.location.pathname).toBe('/services/service-1');
  });

  it('shows a deep link again after a browser refresh', async () => {
    await renderInBrowser('/doctors/doctor-1');
    await heading(doctorName);
    unmountApp();
    const doctorRouter = await renderInBrowser('/doctors/doctor-1');
    await heading(doctorName);
    expect(doctorRouter.state.location.pathname).toBe('/doctors/doctor-1');
    unmountApp();
    await renderInBrowser('/services/service-1');
    await heading(serviceName);
    unmountApp();
    const serviceRouter = await renderInBrowser('/services/service-1');
    await heading(serviceName);
    expect(serviceRouter.state.location.pathname).toBe('/services/service-1');
    expect(document.body.textContent).toContain(doctorName);
  });
});
