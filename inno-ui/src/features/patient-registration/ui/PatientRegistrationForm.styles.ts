import DialogContent from '@mui/material/DialogContent';
import { dialogTitleClasses } from '@mui/material/DialogTitle';
import { styled } from '@mui/material/styles';

export const FormContent = styled(DialogContent)(({ theme }) => ({
  [`.${dialogTitleClasses.root} + &`]: {
    paddingTop: theme.spacing(3),
  },
}));

export const RegistrationForm = styled('form')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
}));

export const RequiredNote = styled('p')(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.secondary,
  fontSize: theme.typography.body2.fontSize,
  lineHeight: theme.typography.body2.lineHeight,
}));
