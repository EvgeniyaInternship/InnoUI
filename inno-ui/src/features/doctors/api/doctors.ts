import { httpClient, requireData } from '@/shared/api/http-client';
import type { EmptySuccess } from '@/shared/api/http-client';
import { profilesHttpOptions } from '@/shared/api/http-options';
import { parsePagedResultDto } from '@/shared/api/dto/paged-result-dto';
import type { PagedResultDto } from '@/shared/api/dto/paged-result-dto';
import {
  parseDoctorAccountDto,
  parseDoctorDto,
} from '@/shared/api/dto/profiles-dto';
import type {
  DoctorAccountDto,
  DoctorDto,
  RegisterDoctorDto,
  UpdateAccountDto,
  UpdateDoctorDto,
} from '@/shared/api/dto/profiles-dto';
import {
  accountUrl,
  doctorsUrl,
  registrationProxyUrl,
} from '@/shared/config/auth';
import { buildUrl } from '@/shared/lib/build-url';
import { isPastCalendarDate } from '@/shared/lib/iso-date';
import {
  dateInputValue,
  doctorPageSize,
  doctorRole,
  toIsoDate,
} from '../model/doctor';
import type {
  CreateDoctorValues,
  DoctorCatalogPage,
  DoctorFilter,
  DoctorSummary,
} from '../model/doctor';

export async function loadDoctors(
  filter: DoctorFilter,
  pageNumber: number,
): Promise<DoctorCatalogPage> {
  const params = new URLSearchParams({
    PageNumber: String(pageNumber),
    PageSize: String(doctorPageSize),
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

export async function loadDoctor(doctorId: string): Promise<DoctorSummary> {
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

async function withAccount(doctor: DoctorDto): Promise<DoctorSummary> {
  const response = await httpClient.get<DoctorAccountDto>(
    buildUrl(accountUrl, { path: doctor.accountId }),
    { ...profilesHttpOptions, parse: parseDoctorAccountDto },
  );
  const account = response.ok ? response.data : null;
  return toDoctorSummary(doctor, account);
}

export async function updateDoctor(
  doctor: DoctorSummary,
  updateAccount: boolean,
): Promise<void> {
  if (
    !isPastCalendarDate(doctor.birthDate) ||
    !isPastCalendarDate(doctor.workStartDate)
  ) {
    throw new Error(
      'Birth date and work start date must be real dates in the past.',
    );
  }
  if (updateAccount) {
    const accountRequest: UpdateAccountDto = {
      id: doctor.accountId,
      phoneNumber: doctor.phoneNumber?.trim() ?? '',
      email: doctor.email?.trim() ?? '',
      role: doctor.role > 0 ? doctor.role : doctorRole,
      photoId: doctor.photoId,
      firstName: doctor.firstName.trim(),
      lastName: doctor.lastName.trim(),
      middleName:
        doctor.middleName === null || doctor.middleName.trim().length === 0
          ? null
          : doctor.middleName.trim(),
    };
    const accountResponse = await httpClient.put<
      EmptySuccess,
      UpdateAccountDto
    >(accountUrl, accountRequest, {
      ...profilesHttpOptions,
      fallbackMessage: 'Could not update this account.',
    });
    requireData(accountResponse);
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

export async function deleteDoctor(doctor: DoctorSummary): Promise<void> {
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

export async function createDoctor(values: CreateDoctorValues): Promise<void> {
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

function toDoctorSummary(
  doctor: DoctorDto,
  account: DoctorAccountDto | null,
): DoctorSummary {
  const middleName = account?.middleName?.trim() ?? '';
  return {
    id: doctor.id,
    accountId: doctor.accountId,
    firstName: account?.firstName ?? '',
    lastName: account?.lastName ?? '',
    middleName: middleName.length === 0 ? null : middleName,
    birthDate: dateInputValue(doctor.birthDate),
    workStartDate: dateInputValue(doctor.workStartDate),
    officeId: doctor.officeId,
    specializationId: doctor.specializationId,
    email: account?.email ?? null,
    phoneNumber: account?.phoneNumber ?? null,
    photoId: account?.photoId ?? null,
    role: account?.role ?? doctorRole,
  };
}
