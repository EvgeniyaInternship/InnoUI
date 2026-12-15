export {
  createDoctor,
  loadDoctor,
  loadDoctorRecords,
  loadDoctors,
  updateDoctor,
} from './api/doctor';
export type {
  DoctorPage,
  DoctorQuery,
  DoctorRecord,
  NewDoctor,
} from './api/doctor';
export { doctorName, hasPastDoctorDates } from './model/doctor';
export type { Doctor } from './model/doctor';
