import { accountRoleLabel } from '../model/account';
import type { AccountName } from '../model/account';

type LabeledAccount = AccountName & {
  role?: number | null;
};

export function formatAccountLabel(account: LabeledAccount): string {
  const firstInitial = account.firstName.trim().charAt(0).toLocaleUpperCase();
  const middleName = account.middleName?.trim() ?? '';
  const middleInitial =
    middleName.length === 0
      ? ''
      : `${middleName.charAt(0).toLocaleUpperCase()}. `;
  const name = `${firstInitial}. ${middleInitial}${account.lastName.trim()}`;
  if (typeof account.role !== 'number' || account.role <= 0) {
    return name;
  }
  return `${name} (${accountRoleLabel(account.role)})`;
}
