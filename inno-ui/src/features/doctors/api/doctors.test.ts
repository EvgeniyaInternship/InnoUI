import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/api/http-client', () => ({
  httpClient: {
    delete: vi.fn(),
  },
  requireData(result: { ok: boolean; data: unknown; message: string }) {
    if (!result.ok) {
      throw new Error(result.message);
    }
    return result.data;
  },
}));

import { httpClient } from '@/shared/api/http-client';
import type { DoctorSummary } from '../model/doctor';
import {
  deleteDoctor,
  deleteDoctorAccount,
  DoctorRemovedAccountRemainsError,
} from './doctors';

const doctor: DoctorSummary = {
  id: 'doctor-1',
  accountId: 'account-1',
  firstName: 'Dan',
  middleName: null,
  lastName: 'Miller',
  birthDate: '1990-01-02',
  workStartDate: '2020-03-04',
  officeId: 'office-1',
  specializationId: 'spec-1',
  email: 'dan.miller@clinic.test',
  phoneNumber: '+10000000000',
  photoId: null,
  role: 3,
};

function deleted() {
  return {
    ok: true as const,
    status: 204,
    data: { success: true as const },
    message: '' as const,
  };
}

function failed(message: string) {
  return {
    ok: false as const,
    status: 500,
    data: null,
    message,
  };
}

beforeEach(() => {
  vi.mocked(httpClient.delete).mockReset();
});

describe('deleteDoctor', () => {
  it('says the doctor is gone when the account delete fails', async () => {
    vi.mocked(httpClient.delete)
      .mockResolvedValueOnce(deleted())
      .mockResolvedValueOnce(failed('Could not delete this account.'));
    const error = await deleteDoctor(doctor).then(
      () => null,
      (deleteError: unknown) => deleteError,
    );
    expect(error).toBeInstanceOf(DoctorRemovedAccountRemainsError);
    if (!(error instanceof DoctorRemovedAccountRemainsError)) {
      return;
    }
    expect(error.accountId).toBe(doctor.accountId);
    expect(error.message).toBe(
      'The doctor was deleted. Could not delete this account.',
    );
  });

  it('leaves the doctor in place when that delete fails', async () => {
    vi.mocked(httpClient.delete).mockResolvedValueOnce(
      failed('Could not delete this doctor.'),
    );
    await expect(deleteDoctor(doctor)).rejects.toThrow(
      'Could not delete this doctor.',
    );
    expect(httpClient.delete).toHaveBeenCalledOnce();
  });

  it('can retry the account delete on its own', async () => {
    vi.mocked(httpClient.delete)
      .mockResolvedValueOnce(failed('Could not delete this account.'))
      .mockResolvedValueOnce(deleted());
    await expect(deleteDoctorAccount(doctor.accountId)).rejects.toThrow(
      'Could not delete this account.',
    );
    await deleteDoctorAccount(doctor.accountId);
    expect(httpClient.delete).toHaveBeenCalledTimes(2);
  });
});
