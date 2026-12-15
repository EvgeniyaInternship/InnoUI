import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { homePath, servicePath } from '@/shared/config/routes';
import { zeroOrGreaterSchema } from '@/shared/lib/validation';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import {
  emptyServiceFilter,
  forgetFilteredServices,
  loadNamedDoctors,
  loadServices,
} from '../api/services';
import type { NamedDoctor, ServiceFilter } from '../api/services';
import { loadSpecializations, recordTitle } from '@/shared/api/facility';
import type { Service } from '@/entities/service';
import type { Specialization } from '@/entities/specialization';
import { Pager } from '@/shared/ui/pager/Pager';
import {
  CatalogHeader,
  CreateAction,
  FilterActions,
  FilterPanel,
} from '@/shared/ui/catalog-filter/catalog-filter.styles';
import {
  BackButton,
  PageHeading as Heading,
  PageSection as ServicePage,
  TitleRow,
} from '@/shared/ui/page-section/page-section.styles';
import { SpecializationIcon } from '@/shared/ui/specialization-icon/SpecializationIcon';
import { CreateServiceDialog } from './CreateServiceDialog';
import {
  CardDescription,
  CardFooter,
  FilterFields,
  NameRow,
  ServiceCard,
  ServiceGrid,
  ServiceMeta,
  SpecialtyMark,
} from './Services.styles';

type ServiceCatalogProps = {
  account: SignedInAccount | null;
};

export function ServiceCatalog({ account }: ServiceCatalogProps) {
  const [draft, setDraft] = useState<ServiceFilter>(emptyServiceFilter);
  const [filter, setFilter] = useState<ServiceFilter>(emptyServiceFilter);
  const [pageNumber, setPageNumber] = useState(0);
  const [services, setServices] = useState<Service[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [doctors, setDoctors] = useState<NamedDoctor[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [namesReady, setNamesReady] = useState(false);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [queryVersion, setQueryVersion] = useState(0);
  const refreshOnLoad = useRef(false);
  const requestKey = JSON.stringify({
    filter,
    pageNumber,
    isCreating,
    queryVersion,
  });
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const isLoading = loadedKey !== requestKey;
  const isAdmin = account?.role === 1;

  useEffect(() => {
    let isCurrent = true;
    void Promise.all([loadNamedDoctors(), loadSpecializations()])
      .then(([nextDoctors, nextSpecializations]) => {
        if (!isCurrent) {
          return;
        }
        setDoctors(nextDoctors.doctors);
        setSpecializations(nextSpecializations);
        setNamesReady(true);
        setReferenceError(nextDoctors.nameError);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) {
          return;
        }
        setReferenceError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load doctors and specializations.',
        );
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    let isCurrent = true;
    const refresh = refreshOnLoad.current;
    refreshOnLoad.current = false;
    void loadServices(filter, pageNumber, { refresh })
      .then((page) => {
        if (!isCurrent) {
          return;
        }
        setServices(page.items);
        setTotalPages(page.totalPages);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) {
          return;
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load services.',
        );
      })
      .finally(() => {
        if (isCurrent) {
          setLoadedKey(requestKey);
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [filter, pageNumber, isCreating, requestKey]);

  const applyFilter = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const minPrice = Number(draft.minPrice);
    const maxPrice = Number(draft.maxPrice);
    if (
      (draft.minPrice.trim().length > 0 &&
        !zeroOrGreaterSchema.safeParse(minPrice).success) ||
      (draft.maxPrice.trim().length > 0 &&
        !zeroOrGreaterSchema.safeParse(maxPrice).success)
    ) {
      setError('Price cannot be less than 0.');
      return;
    }
    setError(null);
    refreshOnLoad.current = true;
    setQueryVersion((version) => version + 1);
    setPageNumber(0);
    setFilter({ ...draft });
  };

  const keepPrice = (value: string): string => {
    if (value.trim().length === 0) {
      return '';
    }
    const price = Number(value);
    if (!zeroOrGreaterSchema.safeParse(price).success) {
      return '';
    }
    return value;
  };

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
      <FilterPanel onSubmit={applyFilter}>
        <FilterFields>
          <TextField
            label="Title"
            size="small"
            value={draft.title}
            onChange={(event) =>
              setDraft((current) => ({ ...current, title: event.target.value }))
            }
            fullWidth
          />
          <TextField
            select
            label="Doctor"
            size="small"
            value={draft.doctorId}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                doctorId: event.target.value,
              }))
            }
            fullWidth
          >
            <MenuItem value="">Any doctor</MenuItem>
            {doctors.map((doctor) => (
              <MenuItem key={doctor.id} value={doctor.id}>
                {doctor.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Status"
            size="small"
            value={draft.isActive}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                isActive: event.target.value as ServiceFilter['isActive'],
              }))
            }
            fullWidth
          >
            <MenuItem value="">Any status</MenuItem>
            <MenuItem value="true">Active</MenuItem>
            <MenuItem value="false">Inactive</MenuItem>
          </TextField>
          <TextField
            label="Min price"
            size="small"
            type="number"
            value={draft.minPrice}
            slotProps={{ htmlInput: { min: 0 } }}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                minPrice: keepPrice(event.target.value),
              }))
            }
            fullWidth
          />
          <TextField
            label="Max price"
            size="small"
            type="number"
            value={draft.maxPrice}
            slotProps={{ htmlInput: { min: 0 } }}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                maxPrice: keepPrice(event.target.value),
              }))
            }
            fullWidth
          />
          <FilterActions>
            <Button type="submit" variant="contained">
              Search
            </Button>
            <Button
              type="button"
              onClick={() => {
                setDraft(emptyServiceFilter);
                setFilter(emptyServiceFilter);
                setPageNumber(0);
              }}
            >
              Clear
            </Button>
          </FilterActions>
        </FilterFields>
      </FilterPanel>
      {referenceError ? <Alert severity="error">{referenceError}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      {isLoading && services.length === 0 ? (
        <Typography color="text.secondary">Loading services.</Typography>
      ) : null}
      {!isLoading && error === null && services.length === 0 ? (
        <Typography color="text.secondary">
          No services match this filter.
        </Typography>
      ) : null}
      <ServiceGrid busy={isLoading && services.length > 0}>
        {services.map((service) => {
          const doctor = doctors.find((item) => item.id === service.doctorId);
          const specialization = namesReady
            ? recordTitle(specializations, doctor?.specializationId ?? '')
            : '';
          return (
            <ServiceCard
              key={service.id}
              unavailable={!service.isActive}
              component={Link}
              to={servicePath(service.id)}
            >
              <NameRow>
                <SpecialtyMark aria-hidden="true">
                  <SpecializationIcon title={specialization} />
                </SpecialtyMark>
                <Typography component="span" variant="h6">
                  {service.title}
                </Typography>
              </NameRow>
              <CardDescription>{service.description}</CardDescription>
              <CardFooter>
                {service.isActive ? (
                  <span />
                ) : (
                  <Chip label="Unavailable yet" size="small" />
                )}
                <ServiceMeta>{`$${service.price.toFixed(2)}`}</ServiceMeta>
              </CardFooter>
            </ServiceCard>
          );
        })}
      </ServiceGrid>
      <Pager
        pageNumber={pageNumber}
        totalPages={totalPages}
        onPageChange={setPageNumber}
      />
      <CreateServiceDialog
        open={isCreating}
        doctors={doctors}
        onClose={() => setIsCreating(false)}
        onCreated={() => {
          forgetFilteredServices();
          setIsCreating(false);
          setPageNumber(0);
          setFilter({ ...filter });
        }}
      />
    </ServicePage>
  );
}
