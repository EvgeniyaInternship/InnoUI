import { httpClient, requireData } from '@/shared/api/http-client';
import type { EmptySuccess } from '@/shared/api/http-client';
import { facilityHttpOptions } from '@/shared/api/http-options';
import { readAllPages } from '@/shared/api/read-all-pages';
import { parsePagedResultDto } from '@/shared/api/dto/paged-result-dto';
import type { PagedResultDto } from '@/shared/api/dto/paged-result-dto';
import { parseServiceDto } from '@/shared/api/dto/facility-dto';
import type {
  CreateServiceDto,
  ServiceDto,
  UpdateServiceDto,
} from '@/shared/api/dto/facility-dto';
import { facilityServicesUrl } from '@/shared/config/auth';
import { buildUrl } from '@/shared/lib/build-url';
import type { Service } from '../model/service';

const defaultDurationMinutes = 30;

export type ServicePage = {
  items: Service[];
  totalPages: number;
};

export type NewService = {
  title: string;
  description: string;
  price: string;
  isActive: boolean;
  doctorId: string;
};

export async function fetchServicePage(
  url: string,
  fallbackMessage: string,
): Promise<ServicePage> {
  const response = await httpClient.get<PagedResultDto<ServiceDto>>(url, {
    ...facilityHttpOptions,
    fallbackMessage,
    parse: parsePagedResultDto(parseServiceDto),
  });
  const page = requireData(response);
  return {
    items: page.items.map(toService),
    totalPages: page.totalPages,
  };
}

export async function readServices(
  query: URLSearchParams,
  fallbackMessage: string,
): Promise<Service[]> {
  const services = await readAllPages(facilityServicesUrl, parseServiceDto, {
    ...facilityHttpOptions,
    query,
    fallbackMessage,
  });
  return services.map(toService);
}

export async function loadServicesByTitle(title: string): Promise<Service[]> {
  const services = await readServices(
    new URLSearchParams({ Title: title.trim() }),
    'Could not load services.',
  );
  return services.filter(
    (item) => item.title.trim().toLowerCase() === title.trim().toLowerCase(),
  );
}

export async function loadService(serviceId: string): Promise<Service> {
  const response = await httpClient.get<ServiceDto>(
    buildUrl(facilityServicesUrl, { path: serviceId }),
    {
      ...facilityHttpOptions,
      fallbackMessage: 'Could not load this service.',
      parse: parseServiceDto,
    },
  );
  return toService(requireData(response));
}

export async function loadDoctorServices(doctorId: string): Promise<Service[]> {
  return readServices(
    new URLSearchParams({ DoctorId: doctorId }),
    'Could not load services.',
  );
}

export async function createService(values: NewService): Promise<void> {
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

export async function updateService(service: Service): Promise<void> {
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

export async function deleteService(serviceId: string): Promise<void> {
  const response = await httpClient.delete(
    buildUrl(facilityServicesUrl, { path: serviceId }),
    {
      ...facilityHttpOptions,
      fallbackMessage: 'Could not delete this service.',
    },
  );
  if (!response.ok && response.status !== 404) {
    throw new Error(response.message);
  }
}

function toService(service: ServiceDto): Service {
  return {
    id: service.id,
    title: service.title,
    description: service.description,
    price: service.price,
    durationMinutes: service.durationMinutes,
    isActive: service.isActive,
    doctorId: service.doctorId,
  };
}
