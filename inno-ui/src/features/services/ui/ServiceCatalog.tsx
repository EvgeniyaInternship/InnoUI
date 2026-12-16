import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import Alert from '@mui/material/Alert';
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
  PageHeading as Heading,
  PageSection as ServicePage,
  TitleRow,
} from '@/shared/ui/page-section/page-section.styles';
import { forgetFilteredServices } from '../api/services';
import { useServiceCatalog } from '../model/use-service-catalog';
import { CreateServiceDialog } from './CreateServiceDialog';
import { ServiceCatalogFilters } from './ServiceCatalogFilters';
import { ServiceCatalogList } from './ServiceCatalogList';

type ServiceCatalogProps = {
  account: SignedInAccount | null;
};

export function ServiceCatalog({ account }: ServiceCatalogProps) {
  const catalog = useServiceCatalog(account);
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
          {catalog.isAdmin ? (
            <CreateAction
              type="button"
              variant="contained"
              onClick={() => catalog.setIsCreating(true)}
            >
              Create service
            </CreateAction>
          ) : null}
        </TitleRow>
      </CatalogHeader>
      <ServiceCatalogFilters
        draft={catalog.draft}
        doctors={catalog.doctors}
        onDraft={catalog.setDraft}
        onSearch={catalog.applyFilter}
        onClear={catalog.clearFilter}
        keepPrice={catalog.keepPrice}
      />
      {catalog.referenceError ? (
        <Alert severity="error">{catalog.referenceError}</Alert>
      ) : null}
      {catalog.error ? <Alert severity="error">{catalog.error}</Alert> : null}
      {catalog.isLoading && catalog.services.length === 0 ? (
        <Typography color="text.secondary">Loading services.</Typography>
      ) : null}
      {!catalog.isLoading &&
      catalog.error === null &&
      catalog.services.length === 0 ? (
        <Typography color="text.secondary">
          No services match this filter.
        </Typography>
      ) : null}
      <ServiceCatalogList
        services={catalog.services}
        doctors={catalog.doctors}
        specializations={catalog.specializations}
        namesReady={catalog.namesReady}
        isLoading={catalog.isLoading}
      />
      <Pager
        pageNumber={catalog.pageNumber}
        totalPages={catalog.totalPages}
        onPageChange={catalog.setPageNumber}
      />
      <CreateServiceDialog
        open={catalog.isCreating}
        doctors={catalog.doctors}
        onClose={() => catalog.setIsCreating(false)}
        onCreated={() => {
          forgetFilteredServices();
          catalog.setIsCreating(false);
          catalog.setPageNumber(0);
          catalog.setFilter({ ...catalog.filter });
        }}
      />
    </ServicePage>
  );
}
