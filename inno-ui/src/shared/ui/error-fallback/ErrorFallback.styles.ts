import { styled } from '@mui/material/styles';
import { PageSection } from '@/shared/ui/page-section/page-section.styles';

export const ErrorSection = styled(PageSection)(({ theme }) => ({
  gap: theme.spacing(2),
}));

export const ErrorActions = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(1.5),
  paddingTop: theme.spacing(1),
  '& > .MuiButton-root': {
    [theme.breakpoints.down('sm')]: {
      flex: '1 1 100%',
    },
  },
}));
