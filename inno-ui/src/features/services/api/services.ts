import { loadAccountContact } from '@/entities/account';
import { loadDoctorRecords } from '@/entities/doctor';
import type { DoctorRecord } from '@/entities/doctor';
import { fetchServicePage, readServices } from '@/entities/service';
import type { Service } from '@/entities/service';
import { facilityServicesUrl } from '@/shared/config/auth';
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
  items: Service[];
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

export const emptyServiceFilter: ServiceFilter = {
  title: '',
  isActive: '',
  doctorId: '',
  minPrice: '',
  maxPrice: '',
};

export const servicePageSize = 9;
const nameRequestLimit = 6;

let filteredServices: { key: string; items: Service[] } | null = null;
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
    return fetchServicePage(
      buildUrl(facilityServicesUrl, { query: params }),
      'Could not load services.',
    );
  }
  const matched = await loadMatchedServices(filter, params);
  const start = pageNumber * servicePageSize;
  return {
    items: matched.slice(start, start + servicePageSize),
    totalPages: Math.ceil(matched.length / servicePageSize),
  };
}

export async function loadNamedDoctors(): Promise<NamedDoctorResult> {
  const doctors = await loadDoctorRecords();
  return nameDoctors(doctors);
}

export async function loadDoctorNames(
  doctorIds: readonly string[],
): Promise<NamedDoctorResult> {
  const wanted = new Set(doctorIds);
  if (wanted.size === 0) {
    return { doctors: [], nameError: null };
  }
  const doctors = await loadDoctorRecords();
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
): Promise<Service[]> {
  const key = filteredServiceKey(filter);
  const generation = filteredServicesGeneration;
  if (filteredServices?.key === key) {
    return filteredServices.items;
  }
  const title = filter.title.trim().toLowerCase();
  const minPrice = Number(filter.minPrice);
  const maxPrice = Number(filter.maxPrice);
  const items = await readServices(params, 'Could not load services.');
  const matched = items.filter((item) => {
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
  });
  if (generation === filteredServicesGeneration) {
    filteredServices = { key, items: matched };
  }
  return matched;
}

async function nameDoctors(
  doctors: readonly DoctorRecord[],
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

async function readNamedDoctor(
  doctor: DoctorRecord,
): Promise<NamedDoctor | null> {
  const account = await loadAccountContact(doctor.accountId);
  if (account === null) {
    return null;
  }
  const name = formatPersonName(account);
  if (name.length === 0) {
    return null;
  }
  return {
    id: doctor.id,
    name,
    specializationId: doctor.specializationId,
  };
}
