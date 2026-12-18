import { http, HttpResponse } from 'msw';
import { readDatabase, mockAdminAccountId } from './clinic-database';
import { isMockVisitorSignedOut, readMockAccountId } from './api-mode';

type Result = { title: string; description: string; recommendations: string };
type Entry = {
  id: string;
  doctorId: string;
  patientId: string;
  serviceId: string;
  startsAt: string;
  endsAt: string;
  status: number;
  hasResult: boolean;
  result?: Result;
};
type Hours = {
  doctorId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};
type Data = { appointments: Entry[]; hours: Hours[]; seedVersion?: number };
const storageKey = 'clinic.mockAppointments';
const prefix = '/appointment-api';
const seedVersion = 1;

function businessDate(offset: number, hour: number): Date {
  const date = new Date();
  date.setUTCHours(hour, 0, 0, 0);
  const direction = Math.sign(offset);
  let remaining = Math.abs(offset);
  while (remaining > 0) {
    date.setUTCDate(date.getUTCDate() + direction);
    if (date.getUTCDay() !== 0 && date.getUTCDay() !== 6) remaining--;
  }
  return date;
}

function seedAppointments(data: Data): Entry[] {
  const clinic = readDatabase();
  const patient = clinic.patients[0];
  if (!patient) return [];

  const appointments: Entry[] = [];
  for (const [index, doctor] of clinic.doctors.entries()) {
    const services = clinic.services.filter(
      (service) => service.doctorId === doctor.id && service.isActive,
    );
    const service = services[0];
    if (!service) continue;
    const examples = [
      { service, date: businessDate(index + 1, 10), status: 1 },
      {
        service: services[1] ?? service,
        date: businessDate(-index - 2, 11),
        status: 2,
      },
      {
        service,
        date: businessDate(-index - 6, 14),
        status: index % 2 === 0 ? 3 : 4,
      },
    ];
    for (const example of examples) {
      const { date, status, service } = example;
      const endsAt = new Date(date.getTime() + service.durationMinutes * 60000);
      if (
        status === 1 &&
        data.appointments.some(
          (entry) =>
            entry.doctorId === doctor.id &&
            entry.status === 1 &&
            Date.parse(entry.startsAt) < endsAt.getTime() &&
            Date.parse(entry.endsAt) > date.getTime(),
        )
      )
        continue;
      const result =
        status === 2 && index % 2 === 0
          ? {
              title: `${service.title} — sample result`,
              description:
                'Example appointment notes for testing the result editor.',
              recommendations: 'Sample follow-up information for UI testing.',
            }
          : undefined;
      appointments.push({
        id: crypto.randomUUID(),
        doctorId: doctor.id,
        patientId: patient.accountId,
        serviceId: service.id,
        startsAt: date.toISOString(),
        endsAt: endsAt.toISOString(),
        status,
        hasResult: result !== undefined,
        result,
      });
    }
  }
  return appointments;
}

function database(): Data {
  const saved = sessionStorage.getItem(storageKey);
  const data: Data = saved
    ? (JSON.parse(saved) as Data)
    : {
        appointments: [],
        hours: readDatabase().doctors.flatMap((doctor) =>
          [1, 2, 3, 4, 5].map((dayOfWeek) => ({
            doctorId: doctor.id,
            dayOfWeek,
            startTime: '09:00:00',
            endTime: '16:00:00',
          })),
        ),
      };
  if (data.seedVersion !== seedVersion) {
    data.appointments.push(...seedAppointments(data));
    data.seedVersion = seedVersion;
    save(data);
  }
  return data;
}
function save(data: Data) {
  sessionStorage.setItem(storageKey, JSON.stringify(data));
}
function account() {
  return isMockVisitorSignedOut()
    ? undefined
    : readDatabase().accounts.find(
        (account) => account.id === (readMockAccountId() ?? mockAdminAccountId),
      );
}
function allowed(entry: Entry, edit = false) {
  const user = account();
  if (!user) return false;
  if (user.role <= 2) return true;
  if (user.role === 3)
    return readDatabase().doctors.some(
      (doctor) => doctor.id === entry.doctorId && doctor.accountId === user.id,
    );
  return !edit && entry.patientId === user.id;
}
function failure(detail: string, status = 400) {
  return HttpResponse.json({ detail }, { status });
}
function slots(
  data: Data,
  doctorId: string,
  serviceId: string,
  date: string,
  ignore?: string,
) {
  const service = readDatabase().services.find(
    (service) =>
      service.id === serviceId &&
      service.doctorId === doctorId &&
      service.isActive,
  );
  if (!service) return [];
  const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
  return data.hours
    .filter((hour) => hour.doctorId === doctorId && hour.dayOfWeek === weekday)
    .flatMap((hour) => {
      const start = Date.parse(date + 'T' + hour.startTime + 'Z');
      const end = Date.parse(date + 'T' + hour.endTime + 'Z');
      const duration = service.durationMinutes * 60000;
      const available: { startsAt: string; endsAt: string }[] = [];
      for (
        let current = start;
        current + duration <= end;
        current += duration
      ) {
        if (
          current < Date.now() ||
          data.appointments.some(
            (item) =>
              item.id !== ignore &&
              item.doctorId === doctorId &&
              (item.status === 1 || item.status === 2) &&
              Date.parse(item.startsAt) < current + duration &&
              Date.parse(item.endsAt) > current,
          )
        )
          continue;
        available.push({
          startsAt: new Date(current).toISOString(),
          endsAt: new Date(current + duration).toISOString(),
        });
      }
      return available;
    });
}
export const appointmentHandlers = [
  http.get(prefix + '/Appointment', ({ request }) => {
    const items = database().appointments.filter((item) => allowed(item));
    const query = new URL(request.url).searchParams;
    const pageNumber = Number(query.get('PageNumber') ?? 0);
    const pageSize = Number(query.get('PageSize') ?? 10);
    return HttpResponse.json({
      items: items.slice(pageNumber * pageSize, (pageNumber + 1) * pageSize),
      totalCount: items.length,
      totalPages: Math.ceil(items.length / pageSize),
      pageNumber,
      pageSize,
    });
  }),
  http.get(prefix + '/Appointment/:id/result', ({ params }) => {
    const item = database().appointments.find(
      (item) => item.id === params.id && allowed(item),
    );
    return item?.result
      ? HttpResponse.json(item.result)
      : failure('Result not found.', 404);
  }),
  http.get(prefix + '/Appointment/:id', ({ params }) => {
    const item = database().appointments.find(
      (item) => item.id === params.id && allowed(item),
    );
    return item
      ? HttpResponse.json(item)
      : failure('Appointment not found.', 404);
  }),
  http.get(prefix + '/TimeSlot', ({ request }) => {
    const query = new URL(request.url).searchParams;
    return HttpResponse.json(
      slots(
        database(),
        query.get('doctorId') ?? '',
        query.get('serviceId') ?? '',
        query.get('date') ?? '',
      ),
    );
  }),
  http.post(prefix + '/Appointment', async ({ request }) => {
    const user = account();
    if (!user || user.role !== 4) return failure('Sign in as a patient.', 403);
    const body = (await request.json()) as Pick<
      Entry,
      'doctorId' | 'serviceId' | 'startsAt'
    >;
    const data = database();
    const available = slots(
      data,
      body.doctorId,
      body.serviceId,
      body.startsAt.slice(0, 10),
    ).find((slot) => slot.startsAt === body.startsAt);
    if (!available) return failure('The requested time is not available.', 409);
    const item = {
      ...body,
      ...available,
      id: crypto.randomUUID(),
      patientId: user.id,
      status: 1,
      hasResult: false,
    };
    data.appointments.push(item);
    save(data);
    return HttpResponse.json(item, { status: 201 });
  }),
  http.put(prefix + '/Appointment', async ({ request }) => {
    const body = (await request.json()) as {
      id: string;
      startsAt?: string;
      status?: number;
    } & Partial<Result>;
    const data = database();
    const item = data.appointments.find(
      (item) => item.id === body.id && allowed(item, true),
    );
    if (!item) return failure('Appointment not found.', 404);
    if (item.status !== 1 && body.startsAt)
      return failure('Only a scheduled appointment can be rescheduled.', 409);
    if (
      (body.status === 1 || body.status === 2) &&
      (item.status === 3 || item.status === 4) &&
      data.appointments.some(
        (other) =>
          other.id !== item.id &&
          other.doctorId === item.doctorId &&
          (other.status === 1 || other.status === 2) &&
          Date.parse(other.startsAt) < Date.parse(item.endsAt) &&
          Date.parse(other.endsAt) > Date.parse(item.startsAt),
      )
    )
      return failure('The requested time overlaps another appointment.', 409);
    if (body.startsAt) {
      const available = slots(
        data,
        item.doctorId,
        item.serviceId,
        body.startsAt.slice(0, 10),
        item.id,
      ).find((slot) => slot.startsAt === body.startsAt);
      if (!available)
        return failure('The requested time is not available.', 409);
      Object.assign(item, available);
    }
    if (body.status) item.status = body.status;
    if (body.title && body.description && body.recommendations) {
      item.result = {
        title: body.title,
        description: body.description,
        recommendations: body.recommendations,
      };
      item.hasResult = true;
    }
    save(data);
    return HttpResponse.json({
      appointment: item,
      result: item.result ?? null,
    });
  }),
  http.get(prefix + '/Schedule', () => HttpResponse.json(database().hours)),
  http.put(prefix + '/Schedule', async ({ request }) => {
    if ((account()?.role ?? 5) > 2) return failure('Permission denied.', 403);
    const { doctorId, windows } = (await request.json()) as {
      doctorId: string;
      windows: Omit<Hours, 'doctorId'>[];
    };
    const data = database();
    const hours = windows.map((window) => ({ ...window, doctorId }));
    data.hours = [
      ...data.hours.filter((hour) => hour.doctorId !== doctorId),
      ...hours,
    ];
    save(data);
    return HttpResponse.json(hours);
  }),
];
