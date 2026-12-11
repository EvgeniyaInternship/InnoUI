import { lazy } from 'react';

export const DoctorsPage = lazy(() =>
  import('@/pages/doctors/ui/DoctorsPage').then((module) => ({
    default: module.DoctorsPage,
  })),
);

export const ServicesPage = lazy(() =>
  import('@/pages/services/ui/ServicesPage').then((module) => ({
    default: module.ServicesPage,
  })),
);
