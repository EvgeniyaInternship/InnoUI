import { httpClient, requireData } from '@/shared/api/http-client';
import type { EmptySuccess } from '@/shared/api/http-client';
import {
  facilityHttpOptions,
  profilesHttpOptions,
} from '@/shared/api/http-options';
import { toDoctorService } from '@/shared/api/facility';
import { readAllPages } from '@/shared/api/read-all-pages';
import type { DoctorService } from '@/shared/api/facility';
import type {
  CreateServiceDto,
  ServiceDto,
  UpdateServiceDto,
} from '@/shared/api/dto/facility-dto';
import { parseServiceDto } from '@/shared/api/dto/facility-dto';
import { parsePagedResultDto } from '@/shared/api/dto/paged-result-dto';
import type { PagedResultDto } from '@/shared/api/dto/paged-result-dto';
import type {
  DoctorAccountDto,
  DoctorDto,
} from '@/shared/api/dto/profiles-dto';
import {
  parseDoctorAccountDto,
  parseDoctorDto,
} from '@/shared/api/dto/profiles-dto';
import {
  accountUrl,
  doctorsUrl,
  facilityServicesUrl,
} from '@/shared/config/auth';
import { buildUrl } from '@/shared/lib/build-url';
import { formatPersonName } from '@/shared/lib/person-name';

export type ServiceFilter = {
  title: string;
  isActive: '' | 'true' | 'false';
  doctorId: string;
  minPrice: string;
  maxPrice: string;
};

export type ServicePage = {
  items: DoctorService[];
  totalPages: number;
};

export type NamedDoctor = {
  id: string;
  name: string;
  specializationId: string;
};

export type NamedDoctorResult = {
  doctors: NamedDoctor[];
  nameError: string | null;
};

export type CreateServiceValues = {
  title: string;
  description: string;
  price: string;
  isActive: boolean;
  doctorId: string;
};

export const emptyServiceFilter: ServiceFilter = {
  title: '',
  isActive: '',
  doctorId: '',
  minPrice: '',
  maxPrice: '',
};

export const servicePageSize = 9;
export const adminRole = 1;
const defaultDurationMinutes = 30;
const nameRequestLimit = 6;

let filteredServices: { key: string; items: DoctorService[] } | null = null;
let filteredServicesGeneration = 0;

export function forgetFilteredServices(): void {
  filteredServices = null;
  filteredServicesGeneration += 1;
}

export async function loadServices(
  filter: ServiceFilter,
  pageNumber: number,
  options: { refresh?: boolean } = {},
): Promise<ServicePage> {
  if (options.refresh === true) {
    forgetFilteredServices();
  }
  const title = filter.title.trim().toLowerCase();
  const hasPrice =
    filter.minPrice.trim().length > 0 || filter.maxPrice.trim().length > 0;
  const needsLocalMatch = hasPrice || title.length > 0;
  const params = new URLSearchParams({
    PageNumber: String(pageNumber),
    PageSize: String(servicePageSize),
  });
  if (filter.isActive.length > 0) {
    params.set('IsActive', filter.isActive);
  }
  if (filter.doctorId.length > 0) {
    params.set('DoctorId', filter.doctorId);
  }
  if (filter.minPrice.trim().length > 0) {
    params.set('MinPrice', filter.minPrice.trim());
  }
  if (filter.maxPrice.trim().length > 0) {
    params.set('MaxPrice', filter.maxPrice.trim());
  }
  if (!needsLocalMatch) {
    const page = await loadServicePage(
      buildUrl(facilityServicesUrl, { query: params }),
      'Could not load services.',
    );
    return {
      items: page.items.map(toDoctorService),
      totalPages: page.totalPages,
    };
  }
  const matched = await loadMatchedServices(filter, params);
  const start = pageNumber * servicePageSize;
  return {
    items: matched.slice(start, start + servicePageSize),
    totalPages: Math.ceil(matched.length / servicePageSize),
  };
}

export async function loadServicesByTitle(
  title: string,
): Promise<DoctorService[]> {
  const services = await readAllPages(facilityServicesUrl, parseServiceDto, {
    ...facilityHttpOptions,
    query: new URLSearchParams({ Title: title.trim() }),
    fallbackMessage: 'Could not load services.',
  });
  return services
    .filter(
      (item) => item.title.trim().toLowerCase() === title.trim().toLowerCase(),
    )
    .map(toDoctorService);
}

export async function loadService(serviceId: string): Promise<DoctorService> {
  const response = await httpClient.get<ServiceDto>(
    buildUrl(facilityServicesUrl, { path: serviceId }),
    {
      ...facilityHttpOptions,
      fallbackMessage: 'Could not load this service.',
      parse: parseServiceDto,
    },
  );
  return toDoctorService(requireData(response));
}

export async function loadNamedDoctors(): Promise<NamedDoctorResult> {
  const doctors = await readAllPages(doctorsUrl, parseDoctorDto, {
    ...profilesHttpOptions,
    fallbackMessage: 'Could not load doctors.',
  });
  return nameDoctors(doctors);
}

export async function loadDoctorNames(
  doctorIds: readonly string[],
): Promise<NamedDoctorResult> {
  const wanted = new Set(doctorIds);
  if (wanted.size === 0) {
    return { doctors: [], nameError: null };
  }
  const doctors = await readAllPages(doctorsUrl, parseDoctorDto, {
    ...profilesHttpOptions,
    fallbackMessage: 'Could not load doctors.',
  });
  const found = doctors.filter((doctor) => wanted.has(doctor.id));
  const named = await nameDoctors(found);
  const foundIds = new Set(found.map((doctor) => doctor.id));
  const hasMissingDoctor = [...wanted].some((id) => !foundIds.has(id));
  if (!hasMissingDoctor) {
    return named;
  }
  return {
    doctors: named.doctors,
    nameError: named.nameError ?? 'Could not load every doctor name.',
  };
}

export async function createService(
  values: CreateServiceValues,
): Promise<void> {
  const request: CreateServiceDto = {
    title: values.title.trim(),
    description: values.description.trim(),
    price: Number(values.price),
    durationMinutes: defaultDurationMinutes,
    isActive: values.isActive,
    doctorId: values.doctorId,
  };
  const response = await httpClient.post<EmptySuccess, CreateServiceDto>(
    facilityServicesUrl,
    request,
    {
      ...facilityHttpOptions,
      fallbackMessage: 'Could not create the service.',
    },
  );
  requireData(response);
}

export async function updateService(service: DoctorService): Promise<void> {
  const request: UpdateServiceDto = {
    id: service.id,
    title: service.title.trim(),
    description: service.description.trim(),
    price: service.price,
    durationMinutes:
      service.durationMinutes > 0
        ? service.durationMinutes
        : defaultDurationMinutes,
    isActive: service.isActive,
    doctorId: service.doctorId,
  };
  const response = await httpClient.put<EmptySuccess, UpdateServiceDto>(
    facilityServicesUrl,
    request,
    {
      ...facilityHttpOptions,
      fallbackMessage: 'Could not save the service.',
    },
  );
  requireData(response);
}

function filteredServiceKey(filter: ServiceFilter): string {
  return JSON.stringify({
    title: filter.title.trim().toLowerCase(),
    isActive: filter.isActive,
    doctorId: filter.doctorId,
    minPrice: filter.minPrice.trim(),
    maxPrice: filter.maxPrice.trim(),
  });
}

async function loadMatchedServices(
  filter: ServiceFilter,
  params: URLSearchParams,
): Promise<DoctorService[]> {
  const key = filteredServiceKey(filter);
  const generation = filteredServicesGeneration;
  if (filteredServices?.key === key) {
    return filteredServices.items;
  }
  const title = filter.title.trim().toLowerCase();
  const minPrice = Number(filter.minPrice);
  const maxPrice = Number(filter.maxPrice);
  const items = await readAllPages(facilityServicesUrl, parseServiceDto, {
    ...facilityHttpOptions,
    query: params,
    fallbackMessage: 'Could not load services.',
  });
  const matched = items
    .filter((item) => {
      if (title.length > 0 && !item.title.toLowerCase().includes(title)) {
        return false;
      }
      if (filter.minPrice.trim().length > 0 && item.price < minPrice) {
        return false;
      }
      if (filter.maxPrice.trim().length > 0 && item.price > maxPrice) {
        return false;
      }
      return true;
    })
    .map(toDoctorService);
  if (generation === filteredServicesGeneration) {
    filteredServices = { key, items: matched };
  }
  return matched;
}

async function loadServicePage(
  url: string,
  fallbackMessage: string,
): Promise<PagedResultDto<ServiceDto>> {
  const response = await httpClient.get<PagedResultDto<ServiceDto>>(url, {
    ...facilityHttpOptions,
    fallbackMessage,
    parse: parsePagedResultDto(parseServiceDto),
  });
  return requireData(response);
}

async function nameDoctors(
  doctors: readonly DoctorDto[],
): Promise<NamedDoctorResult> {
  const named = await mapWithLimit(doctors, nameRequestLimit, readNamedDoctor);
  const loaded = named.flatMap((doctor) => (doctor === null ? [] : [doctor]));
  return {
    doctors: loaded,
    nameError:
      loaded.length === named.length
        ? null
        : 'Could not load every doctor name.',
  };
}

async function mapWithLimit<T, TResult>(
  items: readonly T[],
  limit: number,
  mapItem: (item: T) => Promise<TResult>,
): Promise<TResult[]> {
  const results = new Array<TResult>(items.length);
  let nextIndex = 0;
  const workerCount = Math.min(limit, items.length);
  async function takeNext(): Promise<void> {
    const index = nextIndex;
    if (index >= items.length) {
      return;
    }
    nextIndex += 1;
    results[index] = await mapItem(items[index]);
    await takeNext();
  }
  await Promise.all(Array.from({ length: workerCount }, () => takeNext()));
  return results;
}

async function readNamedDoctor(doctor: DoctorDto): Promise<NamedDoctor | null> {
  const accountResponse = await httpClient.get<DoctorAccountDto>(
    buildUrl(accountUrl, { path: doctor.accountId }),
    { ...facilityHttpOptions, parse: parseDoctorAccountDto },
  );
  if (!accountResponse.ok || accountResponse.data === null) {
    return null;
  }
  const name = formatPersonName(accountResponse.data);
  if (name.length === 0) {
    return null;
  }
  return {
    id: doctor.id,
    name,
    specializationId: doctor.specializationId,
  };
}
