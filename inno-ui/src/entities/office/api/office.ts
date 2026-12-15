import { parseOfficeDto } from '@/shared/api/dto/facility-dto';
import { facilityHttpOptions } from '@/shared/api/http-options';
import { readAllPages } from '@/shared/api/read-all-pages';
import { facilityOfficesUrl } from '@/shared/config/auth';
import type { Office } from '../model/office';

export async function loadOffices(): Promise<Office[]> {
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
