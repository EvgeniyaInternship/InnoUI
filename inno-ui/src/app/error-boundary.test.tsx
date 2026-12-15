import { act } from 'react';
import type { ReactNode } from 'react';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { doctorsPath, homePath } from '@/shared/config/routes';
import { AppThemeProvider } from './providers/AppThemeProvider';
import { RootError, RouteError } from './RouteError';
import { ShellErrorBoundary } from './ShellErrorBoundary';

const roots: Root[] = [];
const routers: Array<{ dispose: () => void }> = [];
const crash = { armed: false };

function CrashOnce() {
  if (crash.armed) {
    throw new Error('boom');
  }
  return <h1>Recovered</h1>;
}

function AlwaysCrash(): ReactNode {
  throw new Error('shell');
}

function Layout() {
  return (
    <>
      <p>Clinic</p>
      <Outlet />
    </>
  );
}

async function mount(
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
  crash.armed = false;
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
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
  vi.restoreAllMocks();
});

describe('route error boundary', () => {
  it('keeps the shell and can try the page again', async () => {
    crash.armed = true;
    const router = createMemoryRouter(
      [
        {
          element: <Layout />,
          children: [
            { path: homePath, element: <h1>Home</h1> },
            {
              path: doctorsPath,
              element: <CrashOnce />,
              errorElement: <RouteError />,
            },
          ],
        },
      ],
      { initialEntries: [doctorsPath] },
    );
    await mount(router);
    await shown('This page could not be shown.');
    expect(document.body.textContent).toContain('Clinic');
    expect(document.body.textContent).not.toContain('boom');
    crash.armed = false;
    await clickButton('Try again');
    await shown('Recovered');
    expect(router.state.location.pathname).toBe(doctorsPath);
  });

  it('returns home from a failed page', async () => {
    const router = createMemoryRouter(
      [
        {
          element: <Layout />,
          children: [
            { path: homePath, element: <h1>Home</h1> },
            {
              path: doctorsPath,
              element: <AlwaysCrash />,
              errorElement: <RouteError />,
            },
          ],
        },
      ],
      { initialEntries: [doctorsPath] },
    );
    await mount(router);
    await shown('This page could not be shown.');
    await clickButton('Back to home');
    await shown('Home');
    expect(router.state.location.pathname).toBe(homePath);
    expect(document.body.textContent).toContain('Clinic');
  });

  it('replaces the shell when the layout crashes', async () => {
    const router = createMemoryRouter(
      [
        {
          element: <AlwaysCrash />,
          errorElement: <RootError />,
          children: [{ path: homePath, element: <h1>Home</h1> }],
        },
      ],
      { initialEntries: [homePath] },
    );
    await mount(router);
    await shown('This page could not be shown.');
    expect(document.body.textContent).not.toContain('Home');
  });
});

describe('shell error boundary', () => {
  it('shows the same fallback and can try again', async () => {
    crash.armed = true;
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    roots.push(root);
    await act(async () => {
      root.render(
        <AppThemeProvider>
          <ShellErrorBoundary>
            <CrashOnce />
          </ShellErrorBoundary>
        </AppThemeProvider>,
      );
    });
    await shown('This page could not be shown.');
    expect(document.body.textContent).not.toContain('boom');
    crash.armed = false;
    await clickButton('Try again');
    await shown('Recovered');
  });
});
