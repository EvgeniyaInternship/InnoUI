import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { deleteAccount } from '@/entities/account';

type DeleteAccountButtonProps = {
  accountId: string;
  onDeleted: () => void;
};

export function DeleteAccountButton({
  accountId,
  onDeleted,
}: DeleteAccountButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirmDelete = (): void => {
    setIsDeleting(true);
    setError(null);
    void deleteAccount(accountId)
      .then(() => {
        onDeleted();
      })
      .catch((deleteError: unknown) => {
        setError(
          deleteError instanceof Error
            ? deleteError.message
            : 'Could not delete the account.',
        );
      })
      .finally(() => {
        setIsDeleting(false);
      });
  };
  return (
    <>
      <Button
        type="button"
        color="error"
        variant="outlined"
        onClick={() => setIsOpen(true)}
      >
        Delete account
      </Button>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Dialog open={isOpen} onClose={() => setIsOpen(false)}>
        <DialogTitle>Delete this account?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            The profile is removed and you are signed out.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            type="button"
            onClick={() => setIsOpen(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            color="error"
            variant="contained"
            onClick={confirmDelete}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting account' : 'Delete account'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
