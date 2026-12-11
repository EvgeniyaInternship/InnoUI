import type { CSSObject, Theme } from '@mui/material/styles';

export function contentFrame(theme: Theme): CSSObject {
  return {
    width: '100%',
    maxWidth: theme.layout.contentMaxWidth,
    minWidth: 0,
    boxSizing: 'border-box',
    marginInline: 'auto',
    paddingLeft: theme.spacing(2),
    paddingRight: theme.spacing(2),
    [theme.breakpoints.up('sm')]: {
      paddingLeft: theme.spacing(3),
      paddingRight: theme.spacing(3),
    },
  };
}
