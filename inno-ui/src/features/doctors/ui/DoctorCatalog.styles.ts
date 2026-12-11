import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';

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

export const FieldGroups = styled('div')(({ theme }) => ({
  display: 'grid',
  gap: theme.spacing(2),
  gridTemplateColumns: theme.layout.grid.fieldSets,
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
}));

export const DoctorGrid = styled('div', {
  shouldForwardProp: (prop) => prop !== 'busy',
})<{ busy?: boolean }>(({ theme, busy }) => ({
  display: 'grid',
  gap: theme.spacing(2),
  width: '100%',
  minWidth: 0,
  gridTemplateColumns: theme.layout.grid.doctorCards,
  alignContent: 'start',
  opacity: busy ? theme.layout.opacity.busy : theme.layout.opacity.solid,
  transition: `opacity ${theme.layout.motion.fade}`,
  '@media (prefers-reduced-motion: reduce)': {
    transition: theme.layout.none,
  },
  [theme.breakpoints.up('md')]: {
    minHeight: theme.layout.catalogMinHeight,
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
  border: theme.layout.hairline(theme.palette.divider),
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
  borderRadius: theme.layout.circle,
  backgroundColor: theme.palette.success.light,
  color: theme.palette.success.dark,
  '& svg': {
    fontSize: theme.layout.icon.action,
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
  maxWidth: '100%',
  minWidth: 0,
  overflowX: 'auto',
  border: theme.layout.hairline(theme.palette.divider),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
  '& th': {
    backgroundColor: theme.palette.success.light,
    color: theme.palette.success.dark,
    fontWeight: theme.layout.fontWeight.semibold,
  },
  '& td': {
    color: theme.palette.text.primary,
    borderColor: theme.palette.divider,
  },
  '& .MuiTableCell-root': {
    paddingInline: theme.spacing(1),
    whiteSpace: 'normal',
    overflowWrap: 'break-word',
  },
}));
