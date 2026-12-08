import Link from '@mui/material/Link';
import { Link as RouterLink } from 'react-router';
import { homePath } from '@/shared/config/routes';
import { PageStatus } from './ClinicApp.styles';

export function RouteError() {
  return (
    <PageStatus>
      This page could not be shown.{' '}
      <Link component={RouterLink} to={homePath}>
        Back to home
      </Link>
    </PageStatus>
  );
}
