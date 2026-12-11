import { generatePath } from 'react-router';

export const homePath = '/';
export const accountPath = '/account';
export const doctorsPath = '/doctors';
export const servicesPath = '/services';
export const doctorAccountPattern = '/doctors/:doctorId';
export const servicePattern = '/services/:serviceId';

export function doctorAccountPath(doctorId: string): string {
  return generatePath(doctorAccountPattern, { doctorId });
}

export function servicePath(serviceId: string): string {
  return generatePath(servicePattern, { serviceId });
}
