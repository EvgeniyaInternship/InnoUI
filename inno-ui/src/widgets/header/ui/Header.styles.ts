import Toolbar from '@mui/material/Toolbar';
import { styled } from '@mui/material/styles';
import { Link } from 'react-router';
import { contentFrame } from '@/shared/ui/content-frame/content-frame.styles';

export const HeaderToolbar = styled(Toolbar)(({ theme }) => ({
  ...contentFrame(theme),
  minHeight: theme.spacing(8),
  gap: theme.spacing(1),
  '&&': {
    ...contentFrame(theme),
  },
}));

export const Brand = styled(Link)(({ theme }) => ({
  flexGrow: 1,
  minWidth: 0,
  padding: 0,
  border: 0,
  background: theme.layout.none,
  color: 'inherit',
  font: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
  textDecoration: 'none',
  fontSize: theme.typography.h6.fontSize,
  fontWeight: theme.typography.h6.fontWeight,
  lineHeight: theme.typography.h6.lineHeight,
  '&:hover': {
    color: 'inherit',
    textDecoration: 'none',
  },
}));
