import { httpClient } from '@/shared/api/http-client';
import { parseAccountResponseDto } from '@/shared/api/dto/profiles-dto';
import type { AccountDto } from '@/shared/api/dto/profiles-dto';
import {
  currentAccountUrl,
  profilesCurrentAccountUrl,
} from '@/shared/config/auth';
import { signedInAccountStorageKey } from './session-storage-key';

export type SignedInAccount = {
  id?: string | null;
  role?: number | null;
  firstName: string;
  middleName: string | null;
  lastName: string;
};

const storageKey = signedInAccountStorageKey;

export function formatAccountLabel(account: SignedInAccount): string {
  const firstInitial = account.firstName.trim().charAt(0).toLocaleUpperCase();
  const middleName = account.middleName?.trim() ?? '';
  const middleInitial =
    middleName.length === 0
      ? ''
      : `${middleName.charAt(0).toLocaleUpperCase()}. `;
  return `${firstInitial}. ${middleInitial}${account.lastName.trim()}`;
}

export function readSignedInAccount(): SignedInAccount | null {
  try {
    const stored = sessionStorage.getItem(storageKey);
    if (stored === null) {
      return null;
    }
    return readStoredAccount(JSON.parse(stored) as unknown);
  } catch {
    return null;
  }
}

export function saveSignedInAccount(account: SignedInAccount): void {
  const current = readSignedInAccount();
  sessionStorage.setItem(
    storageKey,
    JSON.stringify({
      ...current,
      ...account,
      id: account.id ?? current?.id ?? null,
      role: account.role ?? current?.role ?? null,
    }),
  );
}

export function clearSignedInAccount(): void {
  sessionStorage.removeItem(storageKey);
}

type CurrentAccountLookup =
  | { status: 'found'; account: SignedInAccount }
  | { status: 'unauthorized' }
  | { status: 'missing' };

export async function loadSignedInAccount(): Promise<SignedInAccount | null> {
  let wasUnauthorized = false;
  for (const url of [currentAccountUrl, profilesCurrentAccountUrl]) {
    const lookup = await requestCurrentAccount(url);
    if (lookup.status === 'found') {
      saveSignedInAccount(lookup.account);
      return lookup.account;
    }
    if (lookup.status === 'unauthorized') {
      wasUnauthorized = true;
    }
  }
  if (wasUnauthorized) {
    clearSignedInAccount();
    return null;
  }
  return readSignedInAccount();
}

async function requestCurrentAccount(
  url: string,
): Promise<CurrentAccountLookup> {
  const response = await httpClient.get<AccountDto>(url, {
    parse: parseAccountResponseDto,
  });
  if (response.status === 401) {
    return { status: 'unauthorized' };
  }
  if (!response.ok || response.data === null) {
    return { status: 'missing' };
  }
  const account = toSignedInAccount(response.data);
  if (account === null) {
    return { status: 'missing' };
  }
  return { status: 'found', account };
}

export function toSignedInAccount(account: {
  id?: string | null;
  role?: number | null;
  firstName: string;
  lastName: string;
  middleName?: string | null;
}): SignedInAccount | null {
  const firstName = account.firstName.trim();
  const lastName = account.lastName.trim();
  if (firstName.length === 0 || lastName.length === 0) {
    return null;
  }
  const middleName = account.middleName?.trim() ?? '';
  return {
    id: account.id,
    role: account.role,
    firstName,
    lastName,
    middleName: middleName.length === 0 ? null : middleName,
  };
}

function readStoredAccount(value: unknown): SignedInAccount | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const record = value as Record<string, unknown>;
  const firstName =
    typeof record.firstName === 'string' ? record.firstName.trim() : '';
  const lastName =
    typeof record.lastName === 'string' ? record.lastName.trim() : '';
  if (firstName.length === 0 || lastName.length === 0) {
    return null;
  }
  const middleNameValue = record.middleName;
  if (
    middleNameValue !== null &&
    middleNameValue !== undefined &&
    typeof middleNameValue !== 'string'
  ) {
    return null;
  }
  const middleName =
    typeof middleNameValue === 'string' ? middleNameValue.trim() : '';
  const id =
    typeof record.id === 'string' && record.id.length > 0 ? record.id : null;
  const role =
    typeof record.role === 'number' && record.role > 0 ? record.role : null;
  return {
    id,
    role,
    firstName,
    lastName,
    middleName: middleName.length === 0 ? null : middleName,
  };
}
