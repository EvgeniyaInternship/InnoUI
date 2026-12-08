import { RouterProvider } from 'react-router';
import { router } from './router';
import { AppThemeProvider } from './providers/AppThemeProvider';

export function App() {
  return (
    <AppThemeProvider>
      <RouterProvider router={router} />
    </AppThemeProvider>
  );
}
