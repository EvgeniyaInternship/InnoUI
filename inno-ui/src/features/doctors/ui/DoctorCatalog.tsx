import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import { SpecializationIcon } from '@/entities/specialization';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { DateField } from '@/shared/ui/date-field/DateField';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { Link, useNavigate } from 'react-router';
import { authLoginUrl } from '@/shared/config/auth';
import { doctorAccountPath, homePath } from '@/shared/config/routes';
import type { SignedInAccount } from '@/shared/session/signed-in-account';
import { recordTitle } from '@/shared/lib/record-title';
import { accountRole } from '@/entities/account';
import { doctorName, loadDoctors } from '@/entities/doctor';
import type { Doctor } from '@/entities/doctor';
import { loadOffices } from '@/entities/office';
import type { Office } from '@/entities/office';
import { loadSpecializations } from '@/entities/specialization';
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
  PageHeading as DoctorHeading,
  PageSection as DoctorPage,
  TitleRow as DoctorTitleRow,
} from '@/shared/ui/page-section/page-section.styles';
import { doctorPageSize, emptyDoctorFilter } from '../model/doctor';
import type { DoctorFilter } from '../model/doctor';
import { CreateDoctorDialog } from './CreateDoctorDialog';
import {
  DoctorAvatar,
  DoctorCard,
  DoctorGrid,
  DoctorIdentity,
  DoctorMeta,
  FilterFields,
} from './DoctorCatalog.styles';

type DoctorCatalogProps = {
  account: SignedInAccount | null;
};

export function DoctorCatalog({ account }: DoctorCatalogProps) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<DoctorFilter>(emptyDoctorFilter);
  const [filter, setFilter] = useState<DoctorFilter>(emptyDoctorFilter);
  const [pageNumber, setPageNumber] = useState(0);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const requestKey = JSON.stringify({ filter, pageNumber });
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const isLoading = loadedKey !== requestKey;
  const [offices, setOffices] = useState<Office[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [namesReady, setNamesReady] = useState(false);
  const [referenceAttempt, setReferenceAttempt] = useState(0);
  const isAdmin = account?.role === accountRole.admin;

  const retryReference = (): void => {
    setNamesReady(false);
    setReferenceError(null);
    setReferenceAttempt((attempt) => attempt + 1);
  };

  useEffect(() => {
    let isCurrent = true;
    void Promise.all([loadOffices(), loadSpecializations()])
      .then(([nextOffices, nextSpecializations]) => {
        if (!isCurrent) {
          return;
        }
        setOffices(nextOffices);
        setSpecializations(nextSpecializations);
        setNamesReady(true);
        setReferenceError(null);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) {
          return;
        }
        setNamesReady(false);
        setReferenceError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load offices and specializations.',
        );
      });
    return () => {
      isCurrent = false;
    };
  }, [referenceAttempt]);

  useEffect(() => {
    let isCurrent = true;
    void loadDoctors(filter, pageNumber, doctorPageSize)
      .then((page) => {
        if (!isCurrent) {
          return;
        }
        setDoctors(page.items);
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
            : 'Could not load doctors.',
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
  }, [filter, pageNumber, requestKey]);

  const applyFilter = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setPageNumber(0);
    setFilter(draft);
  };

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
                if (referenceError !== null) {
                  retryReference();
                }
              }}
            >
              Create doctor
            </CreateAction>
          ) : null}
        </DoctorTitleRow>
      </CatalogHeader>
      <FilterPanel onSubmit={applyFilter}>
        <FilterFields>
          <TextField
            select
            label="Office"
            size="small"
            value={draft.officeId}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                officeId: event.target.value,
              }))
            }
            fullWidth
          >
            <MenuItem value="">Any office</MenuItem>
            {offices.map((office) => (
              <MenuItem key={office.id} value={office.id}>
                {office.title}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Specialization"
            size="small"
            value={draft.specializationId}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                specializationId: event.target.value,
              }))
            }
            fullWidth
          >
            <MenuItem value="">Any specialization</MenuItem>
            {specializations.map((specialization) => (
              <MenuItem key={specialization.id} value={specialization.id}>
                {specialization.title}
              </MenuItem>
            ))}
          </TextField>
          <DateField
            label="Work start date"
            size="small"
            value={draft.workStartDate}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                workStartDate: event.target.value,
              }))
            }
            fullWidth
          />
          <FilterActions>
            <Button type="submit" variant="contained" size="medium">
              Search
            </Button>
            <Button
              type="button"
              size="medium"
              onClick={() => {
                setDraft(emptyDoctorFilter);
                setFilter(emptyDoctorFilter);
                setPageNumber(0);
              }}
            >
              Clear
            </Button>
          </FilterActions>
        </FilterFields>
      </FilterPanel>
      {referenceError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={retryReference}>
              Try again
            </Button>
          }
        >
          {referenceError}
        </Alert>
      ) : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      {isLoading && doctors.length === 0 ? (
        <Typography color="text.secondary">Loading doctors.</Typography>
      ) : null}
      {!isLoading && error === null && doctors.length === 0 ? (
        <Typography color="text.secondary">
          No doctors match this filter.
        </Typography>
      ) : null}
      <DoctorGrid busy={isLoading && doctors.length > 0}>
        {doctors.map((doctor) => (
          <DoctorCard
            key={doctor.id}
            onClick={() => {
              if (account === null) {
                window.location.assign(authLoginUrl);
                return;
              }
              void navigate(doctorAccountPath(doctor.id));
            }}
          >
            <DoctorIdentity>
              <DoctorAvatar aria-hidden="true">
                <SpecializationIcon
                  title={
                    namesReady
                      ? recordTitle(specializations, doctor.specializationId)
                      : ''
                  }
                />
              </DoctorAvatar>
              <span>
                <Typography component="span" variant="h6">
                  {doctorName(doctor)}
                </Typography>
                <DoctorMeta>
                  {namesReady
                    ? recordTitle(specializations, doctor.specializationId)
                    : ''}
                </DoctorMeta>
                <DoctorMeta>
                  {dayjs(doctor.workStartDate).format('DD MMM YYYY')}
                </DoctorMeta>
              </span>
            </DoctorIdentity>
          </DoctorCard>
        ))}
      </DoctorGrid>
      <Pager
        pageNumber={pageNumber}
        totalPages={totalPages}
        onPageChange={setPageNumber}
      />
      <CreateDoctorDialog
        open={isCreating}
        offices={offices}
        specializations={specializations}
        optionsReady={namesReady}
        optionsError={referenceError}
        onRetryOptions={retryReference}
        onClose={() => setIsCreating(false)}
        onCreated={() => {
          setIsCreating(false);
          setPageNumber(0);
          setFilter({ ...filter });
        }}
      />
    </DoctorPage>
  );
}
