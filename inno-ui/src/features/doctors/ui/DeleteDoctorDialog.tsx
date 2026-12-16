import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

type DeleteDoctorDialogProps = {
  open: boolean;
  isDeleting: boolean;
  accountRemains: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
};

function deleteActionLabel(
  isDeleting: boolean,
  accountRemains: boolean,
): string {
  if (accountRemains) {
    return isDeleting ? 'Deleting account' : 'Delete account';
  }
  return isDeleting ? 'Deleting doctor' : 'Delete doctor';
}

export function DeleteDoctorDialog({
  open,
  isDeleting,
  accountRemains,
  error,
  onClose,
  onConfirm,
}: DeleteDoctorDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!isDeleting) {
          onClose();
        }
      }}
    >
      <DialogTitle>Delete this doctor?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {accountRemains
            ? 'The doctor was deleted. The account is still there.'
            : 'Are you sure you want to delete this doctor? The account is deleted as well.'}
        </DialogContentText>
        {error ? <Alert severity="error">{error}</Alert> : null}
      </DialogContent>
      <DialogActions>
        <Button type="button" onClick={onClose} disabled={isDeleting}>
          Cancel
        </Button>
        <Button
          type="button"
          color="error"
          variant="contained"
          onClick={onConfirm}
          disabled={isDeleting}
        >
          {deleteActionLabel(isDeleting, accountRemains)}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
