import { createBrowserRouter, Navigate, Outlet } from 'react-router';
import type { RouteObject } from 'react-router';
import { MainPage } from '@/pages/main/ui/MainPage';
import {
  accountPath,
  doctorAccountPattern,
  doctorsPath,
  homePath,
  servicePattern,
  servicesPath,
} from '@/shared/config/routes';
import {
  AppointmentsPage,
  BookingPage,
  ResultPage,
  SchedulesPage,
} from '@/pages/appointments/ui/AppointmentsPage';
import { AccountRoute } from './AccountRoute';
import { ClinicApp } from './ClinicApp';
import { DoctorsPage, ServicesPage } from './lazy-pages';
import { RootError, RouteError } from './RouteError';

export function createClinicRoutes(): RouteObject[] {
  return [
    {
      element: <ClinicApp />,
      errorElement: <RootError />,
      children: [
        {
          element: <Outlet />,
          errorElement: <RouteError />,
          children: [
            { index: true, element: <MainPage /> },
            { path: accountPath, element: <AccountRoute /> },
            { path: doctorsPath, element: <DoctorsPage /> },
            { path: doctorAccountPattern, element: <DoctorsPage /> },
            { path: servicesPath, element: <ServicesPage /> },
            { path: servicePattern, element: <ServicesPage /> },
            { path: '/appointments', element: <AppointmentsPage /> },
            { path: '/appointments/book/:serviceId', element: <BookingPage /> },
            {
              path: '/appointments/:appointmentId/result',
              element: <ResultPage />,
            },
            { path: '/doctor-schedules', element: <SchedulesPage /> },
            { path: '*', element: <Navigate to={homePath} replace /> },
          ],
        },
      ],
    },
  ];
}

export const router = createBrowserRouter(createClinicRoutes());
