import type { ReactNode } from 'react';
import { styled } from '@mui/material/styles';

const FieldSet = styled('fieldset')(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
  boxSizing: 'border-box',
  margin: 0,
  padding: theme.spacing(2),
  border: theme.layout.hairline(theme.palette.divider),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
}));

const FieldColumns = styled('div')(({ theme }) => ({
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

const GroupTitle = styled('legend')(({ theme }) => ({
  paddingInline: theme.spacing(0.5),
  color: theme.palette.text.secondary,
  fontSize: theme.typography.body2.fontSize,
}));

type FieldGroupProps = {
  title: string;
  children: ReactNode;
};

export function FieldGroup({ title, children }: FieldGroupProps) {
  return (
    <FieldSet>
      <GroupTitle>{title}</GroupTitle>
      <FieldColumns>{children}</FieldColumns>
    </FieldSet>
  );
}
