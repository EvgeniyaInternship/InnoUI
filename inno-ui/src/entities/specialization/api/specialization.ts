import { parseSpecializationDto } from '@/shared/api/dto/facility-dto';
import { facilityHttpOptions } from '@/shared/api/http-options';
import { readAllPages } from '@/shared/api/read-all-pages';
import { facilitySpecializationsUrl } from '@/shared/config/auth';
import type { Specialization } from '../model/specialization';

export async function loadSpecializations(): Promise<Specialization[]> {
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
