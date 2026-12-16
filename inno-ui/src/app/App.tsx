import { RouterProvider } from 'react-router';
import { router } from './router';
import { AppThemeProvider } from './providers/AppThemeProvider';
import { ShellErrorBoundary } from './ShellErrorBoundary';

export function App() {
  return (
    <AppThemeProvider>
      <ShellErrorBoundary>
        <RouterProvider router={router} />
      </ShellErrorBoundary>
    </AppThemeProvider>
  );
}
