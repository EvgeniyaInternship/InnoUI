import type { FormEvent } from 'react';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { DateField } from '@/shared/ui/date-field/DateField';
import {
  FilterActions,
  FilterPanel,
} from '@/shared/ui/catalog-filter/catalog-filter.styles';
import type { Office } from '@/entities/office';
import type { Specialization } from '@/entities/specialization';
import type { DoctorFilter } from '../model/doctor';
import { FilterFields } from './DoctorCatalog.styles';

type DoctorCatalogFiltersProps = {
  draft: DoctorFilter;
  offices: readonly Office[];
  specializations: readonly Specialization[];
  onDraft: (draft: DoctorFilter) => void;
  onSearch: (event: FormEvent<HTMLFormElement>) => void;
  onClear: () => void;
};

export function DoctorCatalogFilters({
  draft,
  offices,
  specializations,
  onDraft,
  onSearch,
  onClear,
}: DoctorCatalogFiltersProps) {
  return (
    <FilterPanel onSubmit={onSearch}>
      <FilterFields>
        <TextField
          select
          label="Office"
          size="small"
          value={draft.officeId}
          onChange={(event) =>
            onDraft({ ...draft, officeId: event.target.value })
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
            onDraft({ ...draft, specializationId: event.target.value })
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
            onDraft({ ...draft, workStartDate: event.target.value })
          }
          fullWidth
        />
        <FilterActions>
          <Button type="submit" variant="contained" size="medium">
            Search
          </Button>
          <Button type="button" size="medium" onClick={onClear}>
            Clear
          </Button>
        </FilterActions>
      </FilterFields>
    </FilterPanel>
  );
}
