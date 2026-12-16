import { useState } from 'react';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import Alert from '@mui/material/Alert';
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
  PageHeading as Heading,
  PageSection as ServicePage,
  TitleRow,
} from '@/shared/ui/page-section/page-section.styles';
import { forgetFilteredServices } from '../api/services';
import { useServiceFilter } from '../model/use-service-filter';
import { useServicePage } from '../model/use-service-page';
import { useServiceReference } from '../model/use-service-reference';
import { CreateServiceDialog } from './CreateServiceDialog';
import { ServiceCatalogFilters } from './ServiceCatalogFilters';
import { ServiceCatalogList } from './ServiceCatalogList';

type ServiceCatalogProps = {
  account: SignedInAccount | null;
};

export function ServiceCatalog({ account }: ServiceCatalogProps) {
  const reference = useServiceReference();
  const query = useServiceFilter();
  const page = useServicePage(
    query.filter,
    query.pageNumber,
    query.searchCount,
  );
  const [isCreating, setIsCreating] = useState(false);
  const isAdmin = account?.role === accountRole.admin;
  const listError = query.priceError ?? page.error;
  return (
    <ServicePage>
      <CatalogHeader>
        <TitleRow>
          <BackButton
            component={Link}
            to={homePath}
            startIcon={<ArrowBackOutlinedIcon />}
          >
            Back
          </BackButton>
          <Heading>
            <Typography variant="h4" component="h1">
              Services
            </Typography>
            <Typography color="text.secondary">
              Filter by title, doctor, price, and whether the service is active.
            </Typography>
          </Heading>
          {isAdmin ? (
            <CreateAction
              type="button"
              variant="contained"
              onClick={() => setIsCreating(true)}
            >
              Create service
            </CreateAction>
          ) : null}
        </TitleRow>
      </CatalogHeader>
      <ServiceCatalogFilters
        draft={query.draft}
        doctors={reference.doctors}
        onDraft={query.setDraft}
        onSearch={query.applyFilter}
        onClear={query.clearFilter}
        keepPrice={query.keepPrice}
      />
      {reference.referenceError ? (
        <Alert severity="error">{reference.referenceError}</Alert>
      ) : null}
      {listError ? <Alert severity="error">{listError}</Alert> : null}
      {page.isLoading && page.services.length === 0 ? (
        <Typography color="text.secondary">Loading services.</Typography>
      ) : null}
      {!page.isLoading && listError === null && page.services.length === 0 ? (
        <Typography color="text.secondary">
          No services match this filter.
        </Typography>
      ) : null}
      <ServiceCatalogList
        services={page.services}
        doctors={reference.doctors}
        specializations={reference.specializations}
        namesReady={reference.namesReady}
        isLoading={page.isLoading}
      />
      <Pager
        pageNumber={query.pageNumber}
        totalPages={page.totalPages}
        onPageChange={query.setPageNumber}
      />
      <CreateServiceDialog
        open={isCreating}
        doctors={reference.doctors}
        onClose={() => setIsCreating(false)}
        onCreated={() => {
          forgetFilteredServices();
          setIsCreating(false);
          query.repeatFilter();
        }}
      />
    </ServicePage>
  );
}
