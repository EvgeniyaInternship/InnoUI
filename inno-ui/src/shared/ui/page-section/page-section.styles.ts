import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';

export const PageSection = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(3),
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
  paddingBlock: theme.spacing(5),
  [theme.breakpoints.up('md')]: {
    paddingBlock: theme.spacing(8),
  },
}));

export const TitleRow = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  flexWrap: 'wrap',
  justifyContent: 'flex-start',
  gap: theme.spacing(2),
  width: '100%',
  minWidth: 0,
  paddingBottom: theme.spacing(2),
  borderBottom: theme.layout.hairline(theme.palette.divider),
}));

export const BackButton = styled(Button)(({ theme }) => ({
  alignSelf: 'flex-start',
  flex: theme.layout.flexFixed,
  width: 'auto',
  minWidth: 0,
  height: 'auto',
  margin: 0,
  paddingInline: theme.spacing(1.5),
  justifyContent: 'flex-start',
})) as typeof Button;

export const PageHeading = styled('div')(({ theme }) => ({
  display: 'flex',
  flex: '1 1 0',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'center',
  gap: theme.spacing(0.5),
  minWidth: 0,
  textAlign: 'left',
}));
