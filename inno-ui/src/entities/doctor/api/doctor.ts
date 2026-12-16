import { httpClient, requireData } from '@/shared/api/http-client';
import type { EmptySuccess } from '@/shared/api/http-client';
import { profilesHttpOptions } from '@/shared/api/http-options';
import { parsePagedResultDto } from '@/shared/api/dto/paged-result-dto';
import type { PagedResultDto } from '@/shared/api/dto/paged-result-dto';
import { parseDoctorDto } from '@/shared/api/dto/profiles-dto';
import type {
  DoctorDto,
  RegisterDoctorDto,
  UpdateDoctorDto,
} from '@/shared/api/dto/profiles-dto';
import { readAllPages } from '@/shared/api/read-all-pages';
import {
  accountUrl,
  doctorsUrl,
  registrationProxyUrl,
} from '@/shared/config/auth';
import { buildUrl } from '@/shared/lib/build-url';
import { dateInputValue, toIsoDate } from '@/shared/lib/iso-date';
import {
  accountRole,
  loadAccountContact,
  saveLinkedAccount,
} from '@/entities/account/@x/doctor';
import type { AccountContact } from '@/entities/account/@x/doctor';
import { hasPastDoctorDates } from '../model/doctor';
import type { Doctor } from '../model/doctor';

export type DoctorQuery = {
  officeId: string;
  specializationId: string;
  workStartDate: string;
};

export type DoctorPage = {
  items: Doctor[];
  totalPages: number;
  pageNumber: number;
};

export type DoctorRecord = {
  id: string;
  accountId: string;
  specializationId: string;
};

export type NewDoctor = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  middleName: string;
  phoneNumber: string;
  birthDate: string;
  workStartDate: string;
  officeId: string;
  specializationId: string;
};

export async function loadDoctors(
  filter: DoctorQuery,
  pageNumber: number,
  pageSize: number,
): Promise<DoctorPage> {
  const params = new URLSearchParams({
    PageNumber: String(pageNumber),
    PageSize: String(pageSize),
  });
  if (filter.officeId.trim().length > 0) {
    params.set('OfficeId', filter.officeId.trim());
  }
  if (filter.specializationId.trim().length > 0) {
    params.set('SpecializationId', filter.specializationId.trim());
  }
  if (filter.workStartDate.length > 0) {
    params.set('WorkStartDate', toIsoDate(filter.workStartDate));
  }
  const response = await httpClient.get<PagedResultDto<DoctorDto>>(
    buildUrl(doctorsUrl, { query: params }),
    {
      ...profilesHttpOptions,
      fallbackMessage: 'Could not load doctors.',
      parse: parsePagedResultDto(parseDoctorDto),
    },
  );
  const page = requireData(response);
  const items = await Promise.all(page.items.map(withAccount));
  return {
    items,
    totalPages: page.totalPages,
    pageNumber: page.pageNumber,
  };
}

export async function loadDoctor(doctorId: string): Promise<Doctor> {
  const response = await httpClient.get<DoctorDto>(
    buildUrl(doctorsUrl, { path: doctorId }),
    {
      ...profilesHttpOptions,
      fallbackMessage: 'Could not load this doctor.',
      parse: parseDoctorDto,
    },
  );
  return withAccount(requireData(response));
}

export async function loadDoctorRecords(): Promise<DoctorRecord[]> {
  const doctors = await readAllPages(doctorsUrl, parseDoctorDto, {
    ...profilesHttpOptions,
    fallbackMessage: 'Could not load doctors.',
  });
  return doctors.map((doctor) => ({
    id: doctor.id,
    accountId: doctor.accountId,
    specializationId: doctor.specializationId,
  }));
}

export async function updateDoctor(
  doctor: Doctor,
  updateAccount: boolean,
): Promise<void> {
  if (!hasPastDoctorDates(doctor.birthDate, doctor.workStartDate)) {
    throw new Error(
      'Birth date and work start date must be real dates in the past.',
    );
  }
  if (updateAccount) {
    await saveLinkedAccount({
      id: doctor.accountId,
      phoneNumber: doctor.phoneNumber?.trim() ?? '',
      email: doctor.email?.trim() ?? '',
      role: doctor.role > 0 ? doctor.role : accountRole.doctor,
      photoId: doctor.photoId,
      firstName: doctor.firstName.trim(),
      lastName: doctor.lastName.trim(),
      middleName:
        doctor.middleName === null || doctor.middleName.trim().length === 0
          ? null
          : doctor.middleName.trim(),
    });
  }
  const doctorRequest: UpdateDoctorDto = {
    id: doctor.id,
    birthDate: toIsoDate(dateInputValue(doctor.birthDate)),
    workStartDate: toIsoDate(dateInputValue(doctor.workStartDate)),
    officeId: doctor.officeId.trim(),
    specializationId: doctor.specializationId.trim(),
  };
  const response = await httpClient.put<EmptySuccess, UpdateDoctorDto>(
    doctorsUrl,
    doctorRequest,
    {
      ...profilesHttpOptions,
      fallbackMessage: 'Could not update this doctor.',
    },
  );
  requireData(response);
}

export class DoctorRemovedAccountRemainsError extends Error {
  readonly accountId: string;

  constructor(accountId: string, message: string) {
    super(message);
    this.name = 'DoctorRemovedAccountRemainsError';
    this.accountId = accountId;
  }
}

export async function deleteDoctorAccount(accountId: string): Promise<void> {
  const accountResponse = await httpClient.delete(
    buildUrl(accountUrl, { path: accountId }),
    {
      ...profilesHttpOptions,
      fallbackMessage: 'Could not delete this account.',
    },
  );
  if (!accountResponse.ok && accountResponse.status !== 404) {
    throw new Error(accountResponse.message);
  }
}

export async function deleteDoctor(doctor: Doctor): Promise<void> {
  const doctorResponse = await httpClient.delete(
    buildUrl(doctorsUrl, { path: doctor.id }),
    {
      ...profilesHttpOptions,
      fallbackMessage: 'Could not delete this doctor.',
    },
  );
  if (!doctorResponse.ok && doctorResponse.status !== 404) {
    throw new Error(doctorResponse.message);
  }
  try {
    await deleteDoctorAccount(doctor.accountId);
  } catch (error) {
    const detail =
      error instanceof Error && error.message.length > 0
        ? error.message
        : 'Could not delete this account.';
    throw new DoctorRemovedAccountRemainsError(
      doctor.accountId,
      `The doctor was deleted. ${detail}`,
    );
  }
}

export async function createDoctor(values: NewDoctor): Promise<void> {
  const middleName = values.middleName.trim();
  const request: RegisterDoctorDto = {
    role: 'Doctor',
    email: values.email.trim(),
    password: values.password,
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    middleName: middleName.length === 0 ? null : middleName,
    phoneNumber: values.phoneNumber.trim(),
    birthDate: toIsoDate(values.birthDate),
    photoId: null,
    workStartDate: toIsoDate(values.workStartDate),
    officeId: values.officeId.trim(),
    specializationId: values.specializationId.trim(),
  };
  const response = await httpClient.post<EmptySuccess, RegisterDoctorDto>(
    registrationProxyUrl,
    request,
    { ...profilesHttpOptions, fallbackMessage: 'Could not create the doctor.' },
  );
  requireData(response);
}

async function withAccount(doctor: DoctorDto): Promise<Doctor> {
  const account = await loadAccountContact(doctor.accountId);
  return toDoctor(doctor, account);
}

function toDoctor(doctor: DoctorDto, account: AccountContact | null): Doctor {
  return {
    id: doctor.id,
    accountId: doctor.accountId,
    firstName: account?.firstName ?? '',
    lastName: account?.lastName ?? '',
    middleName: account?.middleName ?? null,
    birthDate: dateInputValue(doctor.birthDate),
    workStartDate: dateInputValue(doctor.workStartDate),
    officeId: doctor.officeId,
    specializationId: doctor.specializationId,
    email: account?.email ?? null,
    phoneNumber: account?.phoneNumber ?? null,
    photoId: account?.photoId ?? null,
    role: account?.role ?? accountRole.doctor,
  };
}
