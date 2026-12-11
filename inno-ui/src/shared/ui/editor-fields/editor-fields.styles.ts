import { styled } from '@mui/material/styles';

export const EditorForm = styled('form')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.spacing(2),
  width: '100%',
}));

export const FieldGroup = styled('fieldset')(({ theme }) => ({
  display: 'grid',
  gap: theme.spacing(1.5),
  gridTemplateColumns: '1fr',
  margin: 0,
  minWidth: 0,
  padding: theme.spacing(2),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  [theme.breakpoints.up('sm')]: {
    gridTemplateColumns: '1fr 1fr',
  },
}));

export const GroupTitle = styled('legend')(({ theme }) => ({
  paddingInline: theme.spacing(0.5),
  color: theme.palette.text.secondary,
  fontSize: theme.typography.body2.fontSize,
}));

export const WideControl = styled('div')({
  gridColumn: '1 / -1',
});
