import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';

export const EditorForm = styled('form')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  gap: theme.spacing(2),
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
}));

export const PageEditor = styled(EditorForm)({
  alignSelf: 'stretch',
  width: '100%',
  maxWidth: '100%',
});

export const FormSubmit = styled(Button)({
  alignSelf: 'flex-end',
  width: 'auto',
  maxWidth: '100%',
});

export const EditorActions = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  alignItems: 'center',
  gap: theme.spacing(1),
  width: '100%',
  [theme.breakpoints.down('sm')]: {
    '& > .MuiButton-root': {
      flex: '1 1 100%',
    },
  },
}));

export const PlainFields = styled('div')(({ theme }) => ({
  display: 'grid',
  gap: theme.spacing(1.5),
  width: '100%',
  minWidth: 0,
  gridTemplateColumns: theme.layout.grid.fields,
  '& > *': {
    minWidth: 0,
    maxWidth: '100%',
  },
  '& .MuiFormControl-root': {
    width: '100%',
    minWidth: 0,
    maxWidth: '100%',
  },
}));

export const FieldGroups = styled('div')(({ theme }) => ({
  display: 'grid',
  gap: theme.spacing(2),
  gridTemplateColumns: theme.layout.grid.fieldSets,
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
}));

export const WideControl = styled('div')(({ theme }) => ({
  gridColumn: theme.layout.grid.fullSpan,
  minWidth: 0,
  maxWidth: '100%',
}));

export const ControlRow = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.spacing(2),
  width: '100%',
  minWidth: 0,
  '&& > .MuiFormControl-root': {
    flex: `1 1 ${theme.layout.fieldBasis}`,
    width: 'auto',
    minWidth: `min(100%, ${theme.layout.fieldBasis})`,
    maxWidth: '100%',
  },
  '& .MuiFormControlLabel-root': {
    flex: theme.layout.flexFixed,
    marginLeft: 0,
    maxWidth: '100%',
  },
}));
