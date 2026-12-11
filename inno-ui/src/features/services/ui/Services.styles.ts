import type { JSX } from 'react';
import type { Link } from 'react-router';
import Button, { type ButtonProps } from '@mui/material/Button';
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

export const ServiceGrid = styled('div', {
  shouldForwardProp: (prop) => prop !== 'busy',
})<{ busy?: boolean }>(({ theme, busy }) => ({
  display: 'grid',
  gap: theme.spacing(2),
  gridTemplateColumns: theme.layout.grid.one,
  alignContent: 'start',
  width: '100%',
  minWidth: 0,
  opacity: busy ? theme.layout.opacity.busy : theme.layout.opacity.solid,
  transition: `opacity ${theme.layout.motion.fade}`,
  '@media (prefers-reduced-motion: reduce)': {
    transition: theme.layout.none,
  },
  [theme.breakpoints.up('sm')]: {
    gridTemplateColumns: theme.layout.grid.servicePair,
  },
  [theme.breakpoints.up('lg')]: {
    gridTemplateColumns: theme.layout.grid.serviceTriple,
    minHeight: theme.layout.catalogMinHeight,
  },
}));

export const ServiceCard = styled(Button, {
  shouldForwardProp: (prop) => prop !== 'unavailable',
})<{ unavailable?: boolean }>(({ theme, unavailable }) => ({
  width: '100%',
  height: '100%',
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
  opacity: unavailable
    ? theme.layout.opacity.unavailable
    : theme.layout.opacity.solid,
  '&:hover': {
    backgroundColor: theme.palette.primary.light,
    borderColor: theme.palette.primary.main,
  },
})) as (
  props: ButtonProps<typeof Link> & { unavailable?: boolean },
) => JSX.Element;

export const CardFooter = styled('span')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1),
  width: '100%',
  marginTop: 'auto',
}));

export const NameRow = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  justifyContent: 'flex-start',
  gap: theme.spacing(1),
  width: '100%',
  minWidth: 0,
}));

export const ServiceHeader = styled('header')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.spacing(1.5),
  width: '100%',
  minWidth: 0,
  paddingBottom: theme.spacing(2),
  borderBottom: theme.layout.hairline(theme.palette.divider),
  [theme.breakpoints.up('md')]: {
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr) auto',
    gridTemplateAreas: '"back title price" "back specialty price"',
    columnGap: theme.spacing(2),
    rowGap: theme.spacing(0.5),
    alignItems: 'center',
    '& > :nth-child(1)': {
      gridArea: 'back',
      alignSelf: 'start',
    },
    '& > :nth-child(2)': {
      gridArea: 'title',
    },
    '& > :nth-child(3)': {
      gridArea: 'specialty',
    },
    '& > :nth-child(4)': {
      gridArea: 'price',
      justifySelf: 'end',
    },
  },
}));

export const SpecialtyLine = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
}));

export const ServiceTitle = styled('h1')(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
  margin: 0,
  overflowWrap: 'break-word',
  fontSize: theme.typography.h4.fontSize,
  fontWeight: theme.typography.h4.fontWeight,
  letterSpacing: theme.typography.h4.letterSpacing,
  lineHeight: theme.typography.h4.lineHeight,
}));

export const SpecialtyMark = styled('span')(({ theme }) => ({
  display: 'grid',
  placeItems: 'center',
  flex: theme.layout.flexFixed,
  width: theme.spacing(5),
  height: theme.spacing(5),
  borderRadius: theme.layout.circle,
  backgroundColor: theme.palette.success.light,
  color: theme.palette.success.dark,
  '& svg': {
    fontSize: theme.layout.icon.field,
  },
}));

export const Summary = styled('div', {
  shouldForwardProp: (prop) => prop !== 'inactive',
})<{ inactive?: boolean }>(({ theme, inactive }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.spacing(2),
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
  opacity: inactive
    ? theme.layout.opacity.inactive
    : theme.layout.opacity.solid,
}));

export const ProviderTable = styled('div')(({ theme }) => ({
  width: '100%',
  maxWidth: '100%',
  minWidth: 0,
  overflowX: 'auto',
  backgroundColor: theme.palette.background.paper,
  border: theme.layout.hairline(theme.palette.divider),
  borderRadius: theme.shape.borderRadius,
  '& .MuiTableCell-root': {
    paddingInline: theme.spacing(1),
    whiteSpace: 'normal',
    overflowWrap: 'break-word',
  },
}));

export const AppointmentButton = styled(Button)({
  alignSelf: 'flex-end',
  maxWidth: '100%',
  whiteSpace: 'normal',
});

export const PriceLine = styled('span')(({ theme }) => ({
  margin: 0,
  flex: theme.layout.flexFixed,
  padding: theme.spacing(0.5, 1.25),
  borderRadius: theme.shape.borderRadius,
  border: theme.layout.hairline(theme.palette.divider),
  backgroundColor: theme.palette.background.paper,
  color: theme.palette.text.secondary,
  fontSize: theme.typography.h6.fontSize,
  fontWeight: theme.layout.fontWeight.semibold,
  lineHeight: theme.layout.lineHeight.tight,
}));

export const Description = styled('p')(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.primary,
  lineHeight: theme.layout.lineHeight.body,
}));

export const ServiceMeta = styled('span')(({ theme }) => ({
  display: 'block',
  color: theme.palette.text.secondary,
  fontSize: theme.typography.h6.fontSize,
  fontWeight: theme.layout.fontWeight.medium,
}));

export const CardDescription = styled('span')(({ theme }) => ({
  display: '-webkit-box',
  overflow: 'hidden',
  width: '100%',
  color: theme.palette.text.secondary,
  fontSize: theme.typography.body2.fontSize,
  fontWeight: theme.typography.fontWeightRegular,
  lineHeight: theme.layout.lineHeight.snug,
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: theme.layout.lineClamp,
}));
