import { styled } from '@mui/material/styles';

export const DetailList = styled('dl')(({ theme }) => ({
  display: 'grid',
  gap: 0,
  margin: 0,
  width: '100%',
  minWidth: 0,
  overflow: 'hidden',
  backgroundColor: theme.palette.background.paper,
  border: theme.layout.hairline(theme.palette.divider),
  borderRadius: theme.shape.borderRadius,
  [theme.breakpoints.up('md')]: {
    gridTemplateColumns: theme.layout.grid.two,
  },
}));

export const DetailRow = styled('div')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: theme.layout.grid.detail,
  alignItems: 'baseline',
  gap: theme.spacing(1),
  margin: 0,
  padding: theme.spacing(0.75, 1.5),
  borderBottom: theme.layout.hairline(theme.palette.divider),
  '&:last-child': {
    borderBottom: theme.layout.none,
  },
}));

export const DetailLabel = styled('dt')(({ theme }) => ({
  margin: 0,
  minWidth: 0,
  overflowWrap: 'break-word',
  color: theme.palette.text.secondary,
  fontSize: theme.typography.body2.fontSize,
}));

export const DetailValue = styled('dd')(({ theme }) => ({
  minWidth: 0,
  overflowWrap: 'break-word',
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: theme.typography.body1.fontSize,
  fontWeight: theme.layout.fontWeight.semibold,
}));
