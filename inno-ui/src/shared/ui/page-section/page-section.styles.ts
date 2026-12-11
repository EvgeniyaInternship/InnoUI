import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';

export const PageSection = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(3),
  paddingBlock: theme.spacing(5),
  [theme.breakpoints.up('md')]: {
    paddingBlock: theme.spacing(8),
  },
}));

export const TitleRow = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'flex-start',
  gap: theme.spacing(2),
  width: '100%',
  paddingBottom: theme.spacing(2),
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

export const BackButton = styled(Button)(({ theme }) => ({
  alignSelf: 'flex-start',
  flex: '0 0 auto',
  width: 'auto',
  minWidth: 0,
  height: 'auto',
  margin: 0,
  paddingInline: theme.spacing(1.5),
  justifyContent: 'flex-start',
})) as typeof Button;

export const PageHeading = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'center',
  gap: theme.spacing(0.5),
  textAlign: 'left',
}));
