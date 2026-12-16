import { httpClient } from '@/shared/api/http-client';
import { profilesHttpOptions } from '@/shared/api/http-options';
import { profileFailureMessage } from '@/shared/api/profile-failure';
import {
  parseDoctorDto,
  parseStaffMemberDto,
} from '@/shared/api/dto/profiles-dto';
import type { StaffMemberDto } from '@/shared/api/dto/profiles-dto';
import {
  currentAdminUrl,
  currentDoctorUrl,
  currentReceptionistUrl,
} from '@/shared/config/auth';
import { dateInputValue } from '@/shared/lib/iso-date';
import { accountRole } from '@/entities/account/@x/staff';
import type { StaffProfile } from '../model/staff';

export async function loadStaffDetails(
  role: number,
): Promise<StaffProfile | null> {
  const url = staffUrl(role);
  if (url === null) {
    return null;
  }
  const response = await httpClient.get<StaffMemberDto>(url, {
    ...profilesHttpOptions,
    fallbackMessage: 'Could not load personal information.',
    parse: role === accountRole.doctor ? parseDoctorDto : parseStaffMemberDto,
  });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(
      profileFailureMessage(response, 'Could not load personal information.'),
    );
  }
  return toStaffProfile(response.data);
}

function staffUrl(role: number): string | null {
  if (role === accountRole.doctor) {
    return currentDoctorUrl;
  }
  if (role === accountRole.receptionist) {
    return currentReceptionistUrl;
  }
  if (role === accountRole.admin) {
    return currentAdminUrl;
  }
  return null;
}

function toStaffProfile(staff: StaffMemberDto): StaffProfile {
  return {
    birthDate: dateInputValue(staff.birthDate),
    workStartDate: dateInputValue(staff.workStartDate),
    officeId: staff.officeId,
    specializationId: staff.specializationId,
  };
}
