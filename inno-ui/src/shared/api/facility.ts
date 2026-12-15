import {
  parseOfficeDto,
  parseServiceDto,
  parseSpecializationDto,
} from '@/shared/api/dto/facility-dto';
import type { ServiceDto } from '@/shared/api/dto/facility-dto';
import { facilityHttpOptions } from '@/shared/api/http-options';
import { readAllPages } from '@/shared/api/read-all-pages';
import {
  facilityOfficesUrl,
  facilityServicesUrl,
  facilitySpecializationsUrl,
} from '@/shared/config/auth';

type TitledRecord = {
  id: string;
  title: string;
};

export async function loadOffices() {
  const offices = await readAllPages(facilityOfficesUrl, parseOfficeDto, {
    ...facilityHttpOptions,
    fallbackMessage: 'Could not load offices.',
  });
  return offices.map((office) => ({
    id: office.id,
    title: office.title,
    description: null,
  }));
}

export async function loadSpecializations() {
  const specializations = await readAllPages(
    facilitySpecializationsUrl,
    parseSpecializationDto,
    {
      ...facilityHttpOptions,
      fallbackMessage: 'Could not load specializations.',
    },
  );
  return specializations.map((specialization) => ({
    id: specialization.id,
    title: specialization.title,
    description: specialization.description,
  }));
}

export async function loadDoctorServices(doctorId: string) {
  const services = await readAllPages<ServiceDto>(
    facilityServicesUrl,
    parseServiceDto,
    {
      ...facilityHttpOptions,
      query: new URLSearchParams({ DoctorId: doctorId }),
      fallbackMessage: 'Could not load services.',
    },
  );
  return services.map(toService);
}

export function recordTitle(
  records: readonly TitledRecord[],
  id: string,
): string {
  if (id.length === 0) {
    return '';
  }
  return records.find((record) => record.id === id)?.title ?? 'Unknown';
}

export function toService(service: ServiceDto) {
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
