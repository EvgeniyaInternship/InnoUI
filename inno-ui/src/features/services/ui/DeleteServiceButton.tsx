import { useState } from 'react';
import { useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { deleteService } from '@/entities/service';
import { servicesPath } from '@/shared/config/routes';
import { forgetFilteredServices } from '../api/services';

type DeleteServiceButtonProps = {
  serviceId: string;
  disabled: boolean;
  onPendingChange: (isPending: boolean) => void;
};

export function DeleteServiceButton({
  serviceId,
  disabled,
  onPendingChange,
}: DeleteServiceButtonProps) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const close = (): void => {
    if (isDeleting) {
      return;
    }
    setIsOpen(false);
    onPendingChange(false);
  };
  const confirmDelete = (): void => {
    setIsDeleting(true);
    setError(null);
    onPendingChange(true);
    void deleteService(serviceId)
      .then(() => {
        forgetFilteredServices();
        void navigate(servicesPath);
      })
      .catch((deleteError: unknown) => {
        setError(
          deleteError instanceof Error
            ? deleteError.message
            : 'Could not delete this service.',
        );
        setIsDeleting(false);
      });
  };
  return (
    <>
      <Button
        type="button"
        color="error"
        variant="outlined"
        onClick={() => {
          setError(null);
          setIsOpen(true);
          onPendingChange(true);
        }}
        disabled={disabled || isDeleting}
      >
        Delete service
      </Button>
      <Dialog open={isOpen} onClose={close}>
        <DialogTitle>Delete this service?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This service is removed from the catalog.
          </DialogContentText>
          {error ? <Alert severity="error">{error}</Alert> : null}
        </DialogContent>
        <DialogActions>
          <Button type="button" onClick={close} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            type="button"
            color="error"
            variant="contained"
            onClick={confirmDelete}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting service' : 'Delete service'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
