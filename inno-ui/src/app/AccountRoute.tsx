import { lazy } from 'react';
import { Navigate } from 'react-router';
import { homePath } from '@/shared/config/routes';
import { useClinicSession } from '@/shared/session/clinic-session';
import { PageStatus } from './ClinicApp.styles';

const AccountPage = lazy(() =>
  import('@/pages/account/ui/AccountPage').then((module) => ({
    default: module.AccountPage,
  })),
);

export function AccountRoute() {
  const { account, isSessionReady, updateAccount, logOut } = useClinicSession();
  if (!isSessionReady) {
    return <PageStatus>Loading</PageStatus>;
  }
  if (account === null) {
    return <Navigate to={homePath} replace />;
  }
  return <AccountPage onAccountUpdated={updateAccount} onDeleted={logOut} />;
}
