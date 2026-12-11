import { styled } from '@mui/material/styles';

export const FieldGrid = styled('div')(({ theme }) => ({
  display: 'grid',
  gap: theme.spacing(2),
  width: '100%',
  minWidth: 0,
  gridTemplateColumns: theme.layout.grid.fields,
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

export const WideField = styled('div')(({ theme }) => ({
  [theme.breakpoints.up('sm')]: {
    gridColumn: theme.layout.grid.fullSpan,
  },
}));

export const FieldIconSlot = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  color: theme.palette.text.secondary,
  '& svg': {
    fontSize: theme.layout.icon.field,
  },
}));

export const InsurancePattern = styled('span')(({ theme }) => ({
  display: 'block',
  color: theme.palette.text.secondary,
}));
