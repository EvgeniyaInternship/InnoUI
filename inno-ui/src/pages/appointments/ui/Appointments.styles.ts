import { styled } from '@mui/material/styles';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { keyframes } from '@mui/material/styles';
import { appointmentStatus } from '@/entities/appointment';

const statusColors = {
  [appointmentStatus.scheduled]: {
    background: '#fff3cd',
    text: '#795809',
    border: '#e4c776',
  },
  [appointmentStatus.completed]: {
    background: '#e5f4e9',
    text: '#236344',
    border: '#a5cfb2',
  },
  [appointmentStatus.cancelled]: {
    background: '#fbe8e7',
    text: '#a6332e',
    border: '#e8b1ad',
  },
  [appointmentStatus.noShow]: {
    background: '#edf0f2',
    text: '#525e65',
    border: '#cbd2d6',
  },
};

export const AppointmentStatusField = styled(TextField, {
  shouldForwardProp: (prop) => prop !== 'appointmentStatusValue',
})<{ appointmentStatusValue: number }>(({ appointmentStatusValue }) => {
  const colors =
    statusColors[appointmentStatusValue as keyof typeof statusColors] ??
    statusColors[appointmentStatus.noShow];
  return {
    minWidth: 130,
    '& .MuiOutlinedInput-root': {
      backgroundColor: colors.background,
      color: colors.text,
      '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.border },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: colors.text },
      '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
        borderColor: colors.border,
      },
    },
    '& .MuiSelect-icon': { color: colors.text },
    '& .MuiSelect-select.Mui-disabled': {
      color: colors.text,
      WebkitTextFillColor: colors.text,
    },
  };
});

const reveal = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const SlotButton = styled(Button)(({ theme }) => ({
  transition: `transform ${theme.layout.motion.fade}, background-color ${theme.layout.motion.fade}, box-shadow ${theme.layout.motion.fade}`,
  '&:hover': { transform: 'translateY(-2px)' },
  '&:active': {
    transform: 'scale(0.94)',
    backgroundColor: theme.palette.primary.light,
  },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '&:hover, &:active': { transform: 'none' },
  },
}));

export const SlotConfirmation = styled('div')({
  animation: `${reveal} 220ms ease-out both`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

export const AppointmentPanel = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  border: theme.layout.hairline(theme.palette.divider),
  boxShadow: 'none',
}));
export const AppointmentTable = styled(Paper)(({ theme }) => ({
  overflowX: 'auto',
  border: theme.layout.hairline(theme.palette.divider),
  boxShadow: 'none',
  '& th': {
    backgroundColor: theme.palette.success.light,
    color: theme.palette.success.dark,
    fontWeight: theme.layout.fontWeight.semibold,
  },
  '& td': {
    borderColor: theme.palette.divider,
  },
}));
