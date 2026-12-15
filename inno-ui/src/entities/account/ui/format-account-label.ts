import type { AccountName } from '../model/account';

export function formatAccountLabel(account: AccountName): string {
  const firstInitial = account.firstName.trim().charAt(0).toLocaleUpperCase();
  const middleName = account.middleName?.trim() ?? '';
  const middleInitial =
    middleName.length === 0
      ? ''
      : `${middleName.charAt(0).toLocaleUpperCase()}. `;
  return `${firstInitial}. ${middleInitial}${account.lastName.trim()}`;
}
