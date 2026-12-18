import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';

export const CatalogHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: theme.spacing(2),
  flexWrap: 'wrap',
}));

export const FilterPanel = styled('form')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.5),
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
  boxSizing: 'border-box',
  padding: theme.spacing(2),
  border: theme.layout.hairline(theme.palette.divider),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
}));

export const FilterFields = styled('div')(({ theme }) => ({
  display: 'grid',
  gap: theme.spacing(1.5),
  gridTemplateColumns: theme.layout.grid.filters,
  alignItems: 'end',
  width: '100%',
  minWidth: 0,
  '& > *': {
    minWidth: 0,
    maxWidth: '100%',
  },
  '& .MuiFormControl-root': {
    width: '100%',
    minWidth: 0,
    maxWidth: '100%',
  },
}));

export const FilterActions = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(1),
  maxWidth: '100%',
}));

export const CreateAction = styled(Button)({
  marginLeft: 'auto',
  flexShrink: 0,
  alignSelf: 'flex-end',
});
