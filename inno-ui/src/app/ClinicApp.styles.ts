import { styled } from '@mui/material/styles';
import { contentFrame } from '@/shared/ui/content-frame/content-frame.styles';

export const PageRoot = styled('div')(({ theme }) => ({
  minHeight: theme.layout.pageMinHeight,
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: '100%',
  minWidth: 0,
  backgroundColor: theme.palette.background.default,
}));

export const PageMain = styled('main')(({ theme }) => ({
  ...contentFrame(theme),
  flex: theme.layout.flexFill,
  alignSelf: 'center',
  minWidth: 0,
  maxWidth: theme.layout.contentMaxWidth,
  overflowX: 'clip',
}));

export const PageStatus = styled('p')(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.secondary,
}));
