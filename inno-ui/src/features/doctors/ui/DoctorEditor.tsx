import type { FormEvent, ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import {
  EditorActions,
  FieldGroups,
  FormSubmit,
  PageEditor,
} from '@/shared/ui/editor-fields/editor-fields.styles';

type DoctorEditorProps = {
  isAdmin: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  message: string | null;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onDelete: () => void;
  children: ReactNode;
};

export function DoctorEditor({
  isAdmin,
  isSaving,
  isDeleting,
  message,
  onSave,
  onDelete,
  children,
}: DoctorEditorProps) {
  return (
    <PageEditor onSubmit={onSave}>
      <FieldGroups>{children}</FieldGroups>
      {message ? <Alert severity="success">{message}</Alert> : null}
      <EditorActions>
        {isAdmin ? (
          <Button
            type="button"
            color="error"
            variant="outlined"
            onClick={onDelete}
            disabled={isSaving || isDeleting}
          >
            Delete doctor
          </Button>
        ) : null}
        <FormSubmit
          type="submit"
          variant="contained"
          disabled={isSaving || isDeleting}
        >
          {isSaving ? 'Saving doctor' : 'Save doctor'}
        </FormSubmit>
      </EditorActions>
    </PageEditor>
  );
}
