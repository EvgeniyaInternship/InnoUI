import { http, HttpResponse } from 'msw';
import {
  asRecord,
  readBoolean,
  readField,
  readNumber,
  readString,
} from '@/shared/api/json-record';
import type { JsonRecord } from '@/shared/api/json-record';
import { isMockVisitorSignedOut, readMockAccountId } from './api-mode';
import {
  mockAdminAccountId,
  readDatabase,
  saveDatabase,
} from './clinic-database';
import type {
  MockAccount,
  MockDoctor,
  MockPatient,
  MockService,
  MockStaff,
} from './clinic-database';

const adminRole = 1;
const receptionistRole = 2;
const doctorRole = 3;
const patientRole = 4;

function noContent() {
  return new HttpResponse(null, { status: 204 });
}

function missing() {
  return new HttpResponse(null, { status: 404 });
}

function unauthorized() {
  return new HttpResponse(null, { status: 401 });
}

export const handlers = [
  http.post('/auth/Auth/refresh-token', () => HttpResponse.json({})),
  http.get('/profiles/Account/current', () => {
    const account = signedInAccount();
    return account === undefined
      ? unauthorized()
      : HttpResponse.json(toAccount(account));
  }),
  http.get('/profiles/Patient/current', () => {
    const patient = profileForRole(patientRole, findPatientByAccount);
    return patient === undefined
      ? missing()
      : HttpResponse.json(toPatient(patient));
  }),
  http.get('/profiles/Receptionist/current', () => {
    const member = profileForRole(receptionistRole, findStaffByAccount);
    return member === undefined
      ? missing()
      : HttpResponse.json(toStaff(member));
  }),
  http.get('/profiles/Admin/current', () => {
    const member = profileForRole(adminRole, findStaffByAccount);
    return member === undefined
      ? missing()
      : HttpResponse.json(toStaff(member));
  }),
  http.get('/profiles/Doctor/current', () => {
    const doctor = profileForRole(doctorRole, findDoctorByAccount);
    return doctor === undefined
      ? missing()
      : HttpResponse.json(toDoctor(doctor));
  }),
  http.get('/profiles/Account', ({ request }) => {
    const account = signedInAccount();
    if (!account || account.role === patientRole) return unauthorized();
    const query = new URL(request.url).searchParams;
    const items = readDatabase().accounts.filter(
      (account) =>
        query.get('Role') !== 'Patient' || account.role === patientRole,
    );
    const pageNumber = Number(query.get('PageNumber') ?? 0);
    const pageSize = Number(query.get('PageSize') ?? 100);
    return HttpResponse.json({
      items: items
        .slice(pageNumber * pageSize, (pageNumber + 1) * pageSize)
        .map(toAccount),
      totalCount: items.length,
      totalPages: Math.ceil(items.length / pageSize),
      pageNumber,
      pageSize,
    });
  }),
  http.get('/profiles/Account/:id', ({ params }) => {
    const account = findAccount(String(params.id));
    return account === undefined
      ? missing()
      : HttpResponse.json(toAccount(account));
  }),
  http.put('/profiles/Account', async ({ request }) => {
    const body = await readBody(request);
    const account = findAccount(readString(body, 'id') ?? '');
    if (account === undefined) {
      return missing();
    }
    assignText(account, 'phoneNumber', body);
    assignText(account, 'email', body);
    assignText(account, 'firstName', body);
    assignText(account, 'lastName', body);
    account.middleName = optionalText(body, 'middleName');
    account.photoId = optionalText(body, 'photoId');
    saveDatabase();
    return noContent();
  }),
  http.delete('/profiles/Account/:id', ({ params }) => {
    removeAccount(String(params.id));
    saveDatabase();
    return noContent();
  }),
  http.get('/profiles/Doctor', ({ request }) => {
    const url = new URL(request.url);
    const doctors = readDatabase().doctors.filter((doctor) =>
      matchesDoctor(doctor, url),
    );
    return HttpResponse.json(pageOf(doctors, request));
  }),
  http.get('/profiles/Doctor/:id', ({ params }) => {
    const doctor = findDoctor(String(params.id));
    return doctor === undefined
      ? missing()
      : HttpResponse.json(toDoctor(doctor));
  }),
  http.delete('/profiles/Doctor/:id', ({ params }) => {
    const id = String(params.id);
    const database = readDatabase();
    const doctor = database.doctors.find((item) => item.id === id);
    if (doctor === undefined) {
      return missing();
    }
    database.doctors = database.doctors.filter((item) => item.id !== id);
    database.services = database.services.filter(
      (service) => service.doctorId !== id,
    );
    saveDatabase();
    return noContent();
  }),
  http.put('/profiles/Doctor', async ({ request }) => {
    const body = await readBody(request);
    const doctor = findDoctor(readString(body, 'id') ?? '');
    if (doctor === undefined) {
      return missing();
    }
    assignText(doctor, 'birthDate', body);
    assignText(doctor, 'workStartDate', body);
    assignText(doctor, 'officeId', body);
    assignText(doctor, 'specializationId', body);
    saveDatabase();
    return noContent();
  }),
  http.put('/profiles/Patient', async ({ request }) => {
    const body = await readBody(request);
    const patient = findPatient(readString(body, 'id') ?? '');
    if (patient === undefined) {
      return missing();
    }
    assignText(patient, 'birthDate', body);
    assignText(patient, 'insuranceNumber', body);
    saveDatabase();
    return noContent();
  }),
  http.post(isRegistration, async ({ request }) => {
    const body = await readBody(request);
    const role = registrationRole(body);
    if (role === null) {
      return HttpResponse.json(
        { detail: 'Role is not supported.' },
        { status: 400 },
      );
    }
    const created = accountFromRegistration(body, role);
    readDatabase().accounts.push(created);
    if (role === doctorRole) {
      readDatabase().doctors.push(doctorFromRegistration(body, created.id));
    }
    if (role === patientRole) {
      readDatabase().patients.push(patientFromRegistration(body, created.id));
    }
    saveDatabase();
    if (role === patientRole) {
      return HttpResponse.json({
        account: {
          id: created.id,
          role: created.role,
          firstName: created.firstName,
          lastName: created.lastName,
          middleName: created.middleName,
        },
      });
    }
    return noContent();
  }),
  http.get('/facility/Office', ({ request }) =>
    HttpResponse.json(pageOf(readDatabase().offices, request)),
  ),
  http.get('/facility/Specialization', ({ request }) =>
    HttpResponse.json(pageOf(readDatabase().specializations, request)),
  ),
  http.get('/facility/Service', ({ request }) => {
    const url = new URL(request.url);
    const services = readDatabase().services.filter((service) =>
      matchesService(service, url),
    );
    return HttpResponse.json(pageOf(services, request));
  }),
  http.get('/facility/Service/:id', ({ params }) => {
    const service = findService(String(params.id));
    return service === undefined ? missing() : HttpResponse.json(service);
  }),
  http.post('/facility/Service', async ({ request }) => {
    const body = await readBody(request);
    const created: MockService = {
      id: crypto.randomUUID(),
      title: readString(body, 'title') ?? '',
      description: readString(body, 'description') ?? '',
      price: readNumber(readField(body, 'price')) ?? 0,
      durationMinutes: positiveDuration(body),
      isActive: readBoolean(readField(body, 'isActive')) ?? true,
      doctorId: readString(body, 'doctorId') ?? '',
    };
    readDatabase().services.push(created);
    saveDatabase();
    return noContent();
  }),
  http.delete('/facility/Service/:id', ({ params }) => {
    const id = String(params.id);
    const database = readDatabase();
    const service = database.services.find((item) => item.id === id);
    if (service === undefined) {
      return missing();
    }
    database.services = database.services.filter((item) => item.id !== id);
    saveDatabase();
    return noContent();
  }),
  http.put('/facility/Service', async ({ request }) => {
    const body = await readBody(request);
    const service = findService(readString(body, 'id') ?? '');
    if (service === undefined) {
      return missing();
    }
    assignText(service, 'title', body);
    const description = readString(body, 'description');
    if (description !== null) {
      service.description = description;
    }
    const price = readNumber(readField(body, 'price'));
    if (price !== null) {
      service.price = price;
    }
    const durationMinutes = readNumber(readField(body, 'durationMinutes'));
    if (durationMinutes !== null && durationMinutes > 0) {
      service.durationMinutes = durationMinutes;
    }
    const isActive = readBoolean(readField(body, 'isActive'));
    if (isActive !== null) {
      service.isActive = isActive;
    }
    assignText(service, 'doctorId', body);
    saveDatabase();
    return noContent();
  }),
];

function isRegistration({ request }: { request: Request }): boolean {
  return new URL(request.url).pathname.endsWith('/Registration');
}

function registrationRole(body: JsonRecord): number | null {
  const role = readString(body, 'role')?.toLowerCase();
  if (role === 'patient') {
    return patientRole;
  }
  if (role === 'doctor') {
    return doctorRole;
  }
  return null;
}

function signedInAccount(): MockAccount | undefined {
  if (isMockVisitorSignedOut()) {
    return undefined;
  }
  return findAccount(readMockAccountId() ?? mockAdminAccountId);
}

function profileForRole<T>(
  role: number,
  findProfile: (accountId: string) => T | undefined,
): T | undefined {
  const account = signedInAccount();
  if (account === undefined || account.role !== role) {
    return undefined;
  }
  return findProfile(account.id);
}

function findAccount(id: string): MockAccount | undefined {
  return readDatabase().accounts.find((account) => account.id === id);
}

function findDoctor(id: string): MockDoctor | undefined {
  return readDatabase().doctors.find((doctor) => doctor.id === id);
}

function findPatient(id: string): MockPatient | undefined {
  return readDatabase().patients.find((patient) => patient.id === id);
}

function findPatientByAccount(accountId: string): MockPatient | undefined {
  return readDatabase().patients.find(
    (patient) => patient.accountId === accountId,
  );
}

function findDoctorByAccount(accountId: string): MockDoctor | undefined {
  return readDatabase().doctors.find(
    (doctor) => doctor.accountId === accountId,
  );
}

function findStaffByAccount(accountId: string): MockStaff | undefined {
  return readDatabase().staff.find((member) => member.accountId === accountId);
}

function findService(id: string): MockService | undefined {
  return readDatabase().services.find((service) => service.id === id);
}

function removeAccount(id: string): void {
  const database = readDatabase();
  const doctorIds = new Set(
    database.doctors
      .filter((doctor) => doctor.accountId === id)
      .map((doctor) => doctor.id),
  );
  database.accounts = database.accounts.filter((account) => account.id !== id);
  database.doctors = database.doctors.filter(
    (doctor) => doctor.accountId !== id,
  );
  database.patients = database.patients.filter(
    (patient) => patient.accountId !== id,
  );
  database.staff = database.staff.filter((member) => member.accountId !== id);
  database.services = database.services.filter(
    (service) => !doctorIds.has(service.doctorId),
  );
}

function matchesDoctor(doctor: MockDoctor, url: URL): boolean {
  const officeId = url.searchParams.get('OfficeId') ?? '';
  const specializationId = url.searchParams.get('SpecializationId') ?? '';
  const workStartDate = (url.searchParams.get('WorkStartDate') ?? '').slice(
    0,
    10,
  );
  if (officeId.length > 0 && doctor.officeId !== officeId) {
    return false;
  }
  if (
    specializationId.length > 0 &&
    doctor.specializationId !== specializationId
  ) {
    return false;
  }
  return (
    workStartDate.length === 0 || doctor.workStartDate.startsWith(workStartDate)
  );
}

function matchesService(service: MockService, url: URL): boolean {
  const doctorId = url.searchParams.get('DoctorId') ?? '';
  const title = (url.searchParams.get('Title') ?? '').trim().toLowerCase();
  const isActive = url.searchParams.get('IsActive');
  if (doctorId.length > 0 && service.doctorId !== doctorId) {
    return false;
  }
  if (title.length > 0 && service.title.toLowerCase() !== title) {
    return false;
  }
  if (isActive === 'true' && !service.isActive) {
    return false;
  }
  if (isActive === 'false' && service.isActive) {
    return false;
  }
  return !outsidePrice(service.price, url);
}

function outsidePrice(price: number, url: URL): boolean {
  const minPrice = readNumber(url.searchParams.get('MinPrice'));
  const maxPrice = readNumber(url.searchParams.get('MaxPrice'));
  if (minPrice !== null && price < minPrice) {
    return true;
  }
  return maxPrice !== null && price > maxPrice;
}

function toAccount(account: MockAccount) {
  return { ...account, updatedAt: account.createdAt };
}

function toDoctor(doctor: MockDoctor) {
  return { ...doctor, updatedAt: doctor.createdAt };
}

function toStaff(member: MockStaff) {
  return { ...member, updatedAt: member.createdAt };
}

function toPatient(patient: MockPatient) {
  return { ...patient, updatedAt: patient.createdAt };
}

function accountFromRegistration(body: JsonRecord, role: number): MockAccount {
  return {
    id: crypto.randomUUID(),
    phoneNumber: readString(body, 'phoneNumber') ?? '',
    email: readString(body, 'email') ?? '',
    role,
    photoId: null,
    firstName: readString(body, 'firstName') ?? '',
    lastName: readString(body, 'lastName') ?? '',
    middleName: optionalText(body, 'middleName'),
    createdAt: new Date().toISOString(),
  };
}

function doctorFromRegistration(
  body: JsonRecord,
  accountId: string,
): MockDoctor {
  return {
    id: crypto.randomUUID(),
    accountId,
    birthDate: readString(body, 'birthDate') ?? '',
    workStartDate: readString(body, 'workStartDate') ?? '',
    officeId: readString(body, 'officeId') ?? '',
    specializationId: readString(body, 'specializationId') ?? '',
    createdAt: new Date().toISOString(),
  };
}

function patientFromRegistration(
  body: JsonRecord,
  accountId: string,
): MockPatient {
  return {
    id: crypto.randomUUID(),
    accountId,
    birthDate: readString(body, 'birthDate') ?? '',
    insuranceNumber: readString(body, 'insuranceNumber') ?? '',
    createdAt: new Date().toISOString(),
  };
}

function positiveDuration(body: JsonRecord): number {
  const durationMinutes = readNumber(readField(body, 'durationMinutes'));
  return durationMinutes !== null && durationMinutes > 0 ? durationMinutes : 30;
}

function pageOf<T>(items: readonly T[], request: Request) {
  const url = new URL(request.url);
  const pageSize = positiveInt(url.searchParams.get('PageSize'), 100);
  const pageNumber = nonNegativeInt(url.searchParams.get('PageNumber'), 0);
  const start = pageNumber * pageSize;
  const totalPages =
    items.length === 0 ? 0 : Math.ceil(items.length / pageSize);
  return {
    items: items.slice(start, start + pageSize),
    totalCount: items.length,
    totalPages,
    pageNumber,
    pageSize,
  };
}

async function readBody(request: Request): Promise<JsonRecord> {
  const body: unknown = await request.json();
  return asRecord(body) ?? {};
}

function assignText<T extends JsonRecord>(
  target: T,
  name: keyof T & string,
  body: JsonRecord,
): void {
  const value = readString(body, name);
  if (value !== null) {
    target[name] = value as T[keyof T & string];
  }
}

function optionalText(record: JsonRecord, name: string): string | null {
  const value = readString(record, name)?.trim() ?? '';
  return value.length === 0 ? null : value;
}

function positiveInt(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function nonNegativeInt(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
}
