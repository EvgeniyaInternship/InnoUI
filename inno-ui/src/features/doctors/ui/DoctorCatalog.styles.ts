import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';

export const FilterFields = styled('div')(({ theme }) => ({
  display: 'grid',
  gap: theme.spacing(1.5),
  gridTemplateColumns: '1fr',
  alignItems: 'end',
  [theme.breakpoints.up('md')]: {
    gridTemplateColumns:
      'minmax(0, 1.2fr) minmax(0, 1.2fr) minmax(12rem, 0.9fr) auto',
  },
}));

export const FieldGroups = styled('div')(({ theme }) => ({
  display: 'grid',
  gap: theme.spacing(2),
  gridTemplateColumns: '1fr',
  width: '100%',
  [theme.breakpoints.up('md')]: {
    gridTemplateColumns: '1fr 1fr',
  },
}));

export const DoctorGrid = styled('div')(({ theme }) => ({
  display: 'grid',
  gap: theme.spacing(2),
  gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 18rem))',
  justifyContent: 'start',
  alignContent: 'start',
  [theme.breakpoints.up('md')]: {
    minHeight: `calc(3 * 146px + 2 * ${theme.spacing(2)})`,
  },
}));

export const DoctorCard = styled(Button)(({ theme }) => ({
  width: '100%',
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'flex-start',
  gap: theme.spacing(1),
  padding: theme.spacing(2),
  textAlign: 'left',
  whiteSpace: 'normal',
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  '&:hover': {
    backgroundColor: theme.palette.primary.light,
    borderColor: theme.palette.primary.main,
  },
}));

export const DoctorIdentity = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
}));

export const DoctorAvatar = styled('span')(({ theme }) => ({
  display: 'grid',
  placeItems: 'center',
  width: theme.spacing(6),
  height: theme.spacing(6),
  borderRadius: '50%',
  backgroundColor: theme.palette.success.light,
  color: theme.palette.success.dark,
  '& svg': {
    fontSize: 28,
  },
}));

export const DoctorMeta = styled('span')(({ theme }) => ({
  display: 'block',
  color: theme.palette.text.secondary,
  fontSize: theme.typography.body2.fontSize,
  fontWeight: theme.typography.fontWeightRegular,
}));

export const ServiceSection = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.5),
  width: '100%',
}));

export const ServiceTableWrap = styled('div')(({ theme }) => ({
  width: '100%',
  overflowX: 'auto',
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
  '& th': {
    backgroundColor: theme.palette.success.light,
    color: theme.palette.success.dark,
    fontWeight: 600,
  },
  '& td': {
    color: theme.palette.text.primary,
    borderColor: theme.palette.divider,
  },
}));
