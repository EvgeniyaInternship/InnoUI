import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { homePath } from '@/shared/config/routes';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import { Pager } from '@/shared/ui/pager/Pager';
import {
  CatalogHeader,
  CreateAction,
} from '@/shared/ui/catalog-filter/catalog-filter.styles';
import {
  BackButton,
  PageHeading as DoctorHeading,
  PageSection as DoctorPage,
  TitleRow as DoctorTitleRow,
} from '@/shared/ui/page-section/page-section.styles';
import { useDoctorCatalog } from '../model/use-doctor-catalog';
import { CreateDoctorDialog } from './CreateDoctorDialog';
import { DoctorCatalogFilters } from './DoctorCatalogFilters';
import { DoctorCatalogList } from './DoctorCatalogList';

type DoctorCatalogProps = {
  account: SignedInAccount | null;
};

export function DoctorCatalog({ account }: DoctorCatalogProps) {
  const catalog = useDoctorCatalog(account);
  return (
    <DoctorPage>
      <CatalogHeader>
        <DoctorTitleRow>
          <BackButton
            component={Link}
            to={homePath}
            startIcon={<ArrowBackOutlinedIcon />}
          >
            Back
          </BackButton>
          <DoctorHeading>
            <Typography variant="h4" component="h1">
              Doctors
            </Typography>
            <Typography color="text.secondary">
              Filter by office, specialization, and work start date.
            </Typography>
          </DoctorHeading>
          {catalog.isAdmin ? (
            <CreateAction
              type="button"
              variant="contained"
              onClick={() => {
                catalog.setIsCreating(true);
                if (catalog.referenceError !== null) {
                  catalog.retryReference();
                }
              }}
            >
              Create doctor
            </CreateAction>
          ) : null}
        </DoctorTitleRow>
      </CatalogHeader>
      <DoctorCatalogFilters
        draft={catalog.draft}
        offices={catalog.offices}
        specializations={catalog.specializations}
        onDraft={catalog.setDraft}
        onSearch={catalog.applyFilter}
        onClear={catalog.clearFilter}
      />
      {catalog.referenceError ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={catalog.retryReference}
            >
              Try again
            </Button>
          }
        >
          {catalog.referenceError}
        </Alert>
      ) : null}
      {catalog.error ? <Alert severity="error">{catalog.error}</Alert> : null}
      {catalog.isLoading && catalog.doctors.length === 0 ? (
        <Typography color="text.secondary">Loading doctors.</Typography>
      ) : null}
      {!catalog.isLoading &&
      catalog.error === null &&
      catalog.doctors.length === 0 ? (
        <Typography color="text.secondary">
          No doctors match this filter.
        </Typography>
      ) : null}
      <DoctorCatalogList
        doctors={catalog.doctors}
        account={account}
        isLoading={catalog.isLoading}
        namesReady={catalog.namesReady}
        specializations={catalog.specializations}
      />
      <Pager
        pageNumber={catalog.pageNumber}
        totalPages={catalog.totalPages}
        onPageChange={catalog.setPageNumber}
      />
      <CreateDoctorDialog
        open={catalog.isCreating}
        offices={catalog.offices}
        specializations={catalog.specializations}
        optionsReady={catalog.namesReady}
        optionsError={catalog.referenceError}
        onRetryOptions={catalog.retryReference}
        onClose={() => catalog.setIsCreating(false)}
        onCreated={() => {
          catalog.setIsCreating(false);
          catalog.setPageNumber(0);
          catalog.setFilter({ ...catalog.filter });
        }}
      />
    </DoctorPage>
  );
}
