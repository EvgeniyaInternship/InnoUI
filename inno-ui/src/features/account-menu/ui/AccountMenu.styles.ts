import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';

export const AccountButton = styled(Button)(({ theme }) => ({
  minWidth: 0,
  maxWidth: '100%',
  flexShrink: 1,
  color: theme.palette.primary.contrastText,
  borderColor: theme.palette.primary.contrastText,
  '&:hover': {
    color: theme.palette.primary.contrastText,
    borderColor: theme.palette.primary.contrastText,
    backgroundColor: theme.layout.contrastHover,
  },
}));
