import { readAllPages } from '@/shared/api/read-all-pages';
import { httpClient, requireData } from '@/shared/api/http-client';
import type { EmptySuccess } from '@/shared/api/http-client';
import { profilesHttpOptions } from '@/shared/api/http-options';
import { profileFailureMessage } from '@/shared/api/profile-failure';
import {
  parseAccountDto,
  parseDoctorAccountDto,
} from '@/shared/api/dto/profiles-dto';
import type {
  AccountDto,
  DoctorAccountDto,
  UpdateAccountDto,
} from '@/shared/api/dto/profiles-dto';
import { accountUrl, currentAccountUrl } from '@/shared/config/auth';
import { buildUrl } from '@/shared/lib/build-url';
import type { Account, AccountContact, AccountName } from '../model/account';

export async function loadPatientAccounts(): Promise<Account[]> {
  const patients = await readAllPages(accountUrl, parseAccountDto, {
    query: new URLSearchParams({ Role: 'Patient' }),
    fallbackMessage: 'Could not load patient names.',
    networkMessage: 'Could not reach Profiles.',
  });
  return patients.map(toAccount);
}

export async function loadAccountDetails(): Promise<Account> {
  const response = await httpClient.get<AccountDto>(currentAccountUrl, {
    ...profilesHttpOptions,
    fallbackMessage: 'Could not load the account.',
    parse: parseAccountDto,
  });
  if (!response.ok) {
    throw new Error(
      profileFailureMessage(response, 'Could not load the account.'),
    );
  }
  return toAccount(response.data);
}

export async function loadAccountContact(
  accountId: string,
): Promise<AccountContact | null> {
  const response = await httpClient.get<DoctorAccountDto>(
    buildUrl(accountUrl, { path: accountId }),
    { ...profilesHttpOptions, parse: parseDoctorAccountDto },
  );
  if (!response.ok || response.data === null) {
    return null;
  }
  return toAccountContact(response.data);
}

export async function updateAccountDetails(
  values: Account,
): Promise<AccountName> {
  const response = await httpClient.put<EmptySuccess, UpdateAccountDto>(
    accountUrl,
    toUpdateAccountDto(values),
    {
      ...profilesHttpOptions,
      fallbackMessage: 'Could not update the account.',
    },
  );
  if (!response.ok) {
    throw new Error(
      profileFailureMessage(response, 'Could not update the account.'),
    );
  }
  const middleName = values.middleName.trim();
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    middleName: middleName.length === 0 ? null : middleName,
  };
}

export async function saveLinkedAccount(values: {
  id: string;
  phoneNumber: string;
  email: string;
  role: number;
  photoId: string | null;
  firstName: string;
  lastName: string;
  middleName: string | null;
}): Promise<void> {
  const request: UpdateAccountDto = {
    id: values.id,
    phoneNumber: values.phoneNumber,
    email: values.email,
    role: values.role,
    photoId: values.photoId,
    firstName: values.firstName,
    lastName: values.lastName,
    middleName: values.middleName,
  };
  const response = await httpClient.put<EmptySuccess, UpdateAccountDto>(
    accountUrl,
    request,
    {
      ...profilesHttpOptions,
      fallbackMessage: 'Could not update this account.',
    },
  );
  requireData(response);
}

export async function deleteAccount(accountId: string): Promise<void> {
  const response = await httpClient.delete(
    buildUrl(accountUrl, { path: accountId }),
    {
      ...profilesHttpOptions,
      fallbackMessage: 'Could not delete the account.',
    },
  );
  if (!response.ok) {
    throw new Error(
      profileFailureMessage(response, 'Could not delete the account.'),
    );
  }
}

function toAccount(account: AccountDto): Account {
  return {
    id: account.id,
    email: account.email,
    phoneNumber: account.phoneNumber,
    role: account.role,
    photoId: account.photoId,
    firstName: account.firstName,
    lastName: account.lastName,
    middleName: account.middleName ?? '',
    createdAt: account.createdAt,
  };
}

function toAccountContact(account: DoctorAccountDto): AccountContact {
  const middleName = account.middleName?.trim() ?? '';
  return {
    firstName: account.firstName,
    lastName: account.lastName,
    middleName: middleName.length === 0 ? null : middleName,
    email: account.email,
    phoneNumber: account.phoneNumber,
    photoId: account.photoId,
    role: account.role,
  };
}

function toUpdateAccountDto(values: Account): UpdateAccountDto {
  const middleName = values.middleName.trim();
  return {
    id: values.id,
    phoneNumber: values.phoneNumber.trim(),
    email: values.email.trim(),
    role: values.role,
    photoId: values.photoId,
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    middleName: middleName.length === 0 ? null : middleName,
  };
}
