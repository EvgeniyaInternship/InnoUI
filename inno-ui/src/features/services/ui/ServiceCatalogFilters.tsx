import type { FormEvent } from 'react';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import {
  FilterActions,
  FilterPanel,
} from '@/shared/ui/catalog-filter/catalog-filter.styles';
import type { NamedDoctor, ServiceFilter } from '../api/services';
import { FilterFields } from './Services.styles';

type ServiceCatalogFiltersProps = {
  draft: ServiceFilter;
  doctors: readonly NamedDoctor[];
  onDraft: (draft: ServiceFilter) => void;
  onSearch: (event: FormEvent<HTMLFormElement>) => void;
  onClear: () => void;
  keepPrice: (value: string) => string;
};

export function ServiceCatalogFilters({
  draft,
  doctors,
  onDraft,
  onSearch,
  onClear,
  keepPrice,
}: ServiceCatalogFiltersProps) {
  return (
    <FilterPanel onSubmit={onSearch}>
      <FilterFields>
        <TextField
          label="Title"
          size="small"
          value={draft.title}
          onChange={(event) => onDraft({ ...draft, title: event.target.value })}
          fullWidth
        />
        <TextField
          select
          label="Doctor"
          size="small"
          value={draft.doctorId}
          onChange={(event) =>
            onDraft({ ...draft, doctorId: event.target.value })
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
            onDraft({
              ...draft,
              isActive: event.target.value as ServiceFilter['isActive'],
            })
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
            onDraft({ ...draft, minPrice: keepPrice(event.target.value) })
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
            onDraft({ ...draft, maxPrice: keepPrice(event.target.value) })
          }
          fullWidth
        />
        <FilterActions>
          <Button type="submit" variant="contained">
            Search
          </Button>
          <Button type="button" onClick={onClear}>
            Clear
          </Button>
        </FilterActions>
      </FilterFields>
    </FilterPanel>
  );
}
