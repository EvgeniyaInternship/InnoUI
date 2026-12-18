import { useState } from 'react';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { accountRole } from '@/entities/account';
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
import { useDoctorFilter } from '../model/use-doctor-filter';
import { useDoctorPage } from '../model/use-doctor-page';
import { useDoctorReference } from '../model/use-doctor-reference';
import { CreateDoctorDialog } from './CreateDoctorDialog';
import { DoctorCatalogFilters } from './DoctorCatalogFilters';
import { DoctorCatalogList } from './DoctorCatalogList';

type DoctorCatalogProps = {
  account: SignedInAccount | null;
};

export function DoctorCatalog({ account }: DoctorCatalogProps) {
  const reference = useDoctorReference();
  const query = useDoctorFilter();
  const page = useDoctorPage(query.filter, query.pageNumber);
  const [isCreating, setIsCreating] = useState(false);
  const isAdmin = account?.role === accountRole.admin;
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
          {isAdmin ? (
            <CreateAction
              type="button"
              variant="contained"
              onClick={() => {
                setIsCreating(true);
                if (reference.referenceError !== null) {
                  reference.retryReference();
                }
              }}
            >
              Create doctor
            </CreateAction>
          ) : null}
        </DoctorTitleRow>
      </CatalogHeader>
      <DoctorCatalogFilters
        draft={query.draft}
        offices={reference.offices}
        specializations={reference.specializations}
        onDraft={query.setDraft}
        onSearch={query.applyFilter}
        onClear={query.clearFilter}
      />
      {reference.referenceError ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={reference.retryReference}
            >
              Try again
            </Button>
          }
        >
          {reference.referenceError}
        </Alert>
      ) : null}
      {page.error ? <Alert severity="error">{page.error}</Alert> : null}
      {page.isLoading && page.doctors.length === 0 ? (
        <Typography color="text.secondary">Loading doctors.</Typography>
      ) : null}
      {!page.isLoading && page.error === null && page.doctors.length === 0 ? (
        <Typography color="text.secondary">
          No doctors match this filter.
        </Typography>
      ) : null}
      <DoctorCatalogList
        doctors={page.doctors}
        account={account}
        isLoading={page.isLoading}
        namesReady={reference.namesReady}
        specializations={reference.specializations}
      />
      <Pager
        pageNumber={query.pageNumber}
        totalPages={page.totalPages}
        onPageChange={query.setPageNumber}
      />
      <CreateDoctorDialog
        open={isCreating}
        offices={reference.offices}
        specializations={reference.specializations}
        optionsReady={reference.namesReady}
        optionsError={reference.referenceError}
        onRetryOptions={reference.retryReference}
        onClose={() => setIsCreating(false)}
        onCreated={() => {
          setIsCreating(false);
          query.repeatFilter();
        }}
      />
    </DoctorPage>
  );
}
