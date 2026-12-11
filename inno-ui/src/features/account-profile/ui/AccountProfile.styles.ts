import Paper from '@mui/material/Paper';
import { styled } from '@mui/material/styles';

export const ProfileLead = styled('p')(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.secondary,
}));

export const IdentityCard = styled(Paper)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.spacing(2),
  padding: theme.spacing(3),
  [theme.breakpoints.up('sm')]: {
    flexDirection: 'row',
    alignItems: 'center',
  },
}));

export const PhotoFrame = styled('div')(({ theme }) => ({
  display: 'grid',
  placeItems: 'center',
  flex: '0 0 auto',
  width: theme.spacing(16),
  height: theme.spacing(16),
  borderRadius: '50%',
  backgroundColor: theme.palette.primary.light,
  color: theme.palette.primary.main,
  '& svg': {
    fontSize: 72,
  },
}));

export const IdentityCopy = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.5),
}));

export const PhotoCaption = styled('span')(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontSize: theme.typography.body2.fontSize,
}));

export const ProfileCard = styled(Paper)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
  padding: theme.spacing(3),
}));

export const ProfileForm = styled('form')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
}));

export const FormActions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
});

export const DangerZone = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.spacing(1),
}));
