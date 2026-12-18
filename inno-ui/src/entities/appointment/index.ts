import { z } from 'zod';
import { httpClient, requireData } from '@/shared/api/http-client';
import { readAllPages } from '@/shared/api/read-all-pages';
import { buildUrl } from '@/shared/lib/build-url';

const base = '/appointment-api';
const url = `${base}/Appointment`;
export const statuses = [
  'Scheduled',
  'Completed',
  'Cancelled',
  'No show',
] as const;
export const appointmentStatus = {
  scheduled: 1,
  completed: 2,
  cancelled: 3,
  noShow: 4,
} as const;
const appointmentSchema = z.object({
  id: z.string(),
  doctorId: z.string(),
  patientId: z.string(),
  serviceId: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  status: z.number().int().min(1).max(4),
  hasResult: z.boolean(),
});
const slotSchema = z.object({ startsAt: z.string(), endsAt: z.string() });
const resultSchema = z.object({
  title: z.string(),
  description: z.string(),
  recommendations: z.string(),
});
const windowSchema = z.object({
  doctorId: z.string(),
  dayOfWeek: z.number(),
  startTime: z.string(),
  endTime: z.string(),
});
export type Appointment = z.infer<typeof appointmentSchema>;
export function canOpenAppointmentResult(appointment: Appointment): boolean {
  return (
    appointment.hasResult || appointment.status === appointmentStatus.completed
  );
}
export type Slot = z.infer<typeof slotSchema>;
export type AppointmentResult = z.infer<typeof resultSchema>;
export type WorkingHours = z.infer<typeof windowSchema>;
const parse =
  <T>(schema: z.ZodType<T>) =>
  (value: unknown): T | null => {
    const result = schema.safeParse(value);
    return result.success ? result.data : null;
  };
async function get<T>(address: string, schema: z.ZodType<T>): Promise<T> {
  return requireData(await httpClient.get(address, { parse: parse(schema) }));
}
export function loadAppointments() {
  return readAllPages(url, parse(appointmentSchema), {
    fallbackMessage: 'Could not load appointments.',
    networkMessage: 'Could not reach the appointments API.',
  });
}
export function loadAppointment(id: string) {
  return get(`${url}/${id}`, appointmentSchema);
}
export function loadResult(id: string) {
  return get(`${url}/${id}/result`, resultSchema);
}
export function loadSlots(doctorId: string, serviceId: string, date: string) {
  return get(
    buildUrl(`${base}/TimeSlot`, {
      query: new URLSearchParams({ doctorId, serviceId, date }),
    }),
    z.array(slotSchema),
  );
}
export async function createAppointment(
  values: Pick<
    Appointment,
    'doctorId' | 'patientId' | 'serviceId' | 'startsAt'
  >,
) {
  return requireData(
    await httpClient.post(url, values, { parse: parse(appointmentSchema) }),
  );
}
export async function updateAppointment(
  values: {
    id: string;
    status?: number;
    startsAt?: string;
  } & Partial<AppointmentResult>,
) {
  return requireData(
    await httpClient.put(url, values, {
      parse: parse(
        z.object({
          appointment: appointmentSchema,
          result: resultSchema.nullable(),
        }),
      ),
    }),
  );
}
export function loadSchedule() {
  return get(`${base}/Schedule`, z.array(windowSchema));
}
export async function saveSchedule(
  doctorId: string,
  windows: Omit<WorkingHours, 'doctorId'>[],
) {
  return requireData(
    await httpClient.put(
      `${base}/Schedule`,
      { doctorId, windows },
      { parse: parse(z.array(windowSchema)) },
    ),
  );
}
