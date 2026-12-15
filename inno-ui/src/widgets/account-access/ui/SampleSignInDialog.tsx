import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import { homePath } from '@/shared/config/routes';
import { signInMockVisitor } from '@/shared/api/mock/api-mode';
import { listSignInAccounts } from '@/shared/api/mock/clinic-database';
import {
  ChoiceActions,
  ChoiceContent,
  SampleAccountButton,
} from './AccountAccessDialog.styles';

type SampleSignInDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function SampleSignInDialog({ open, onClose }: SampleSignInDialogProps) {
  const accounts = open ? listSignInAccounts() : [];
  const choose = (accountId: string): void => {
    signInMockVisitor(accountId);
    onClose();
    window.location.assign(homePath);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      scroll="paper"
    >
      <DialogTitle>Sign in</DialogTitle>
      <ChoiceContent>
        <Typography color="text.secondary">
          Choose who to enter as. Sample mode does not ask for a password.
        </Typography>
        <ChoiceActions>
          {accounts.map((account) => (
            <SampleAccountButton
              key={account.id}
              variant="outlined"
              fullWidth
              onClick={() => choose(account.id)}
            >
              <span>
                {account.firstName} {account.lastName}
              </span>
              <Typography
                component="span"
                variant="body2"
                color="text.secondary"
              >
                {roleTitle(account.role)}
              </Typography>
            </SampleAccountButton>
          ))}
        </ChoiceActions>
      </ChoiceContent>
    </Dialog>
  );
}

function roleTitle(role: number): string {
  if (role === 1) {
    return 'Admin';
  }
  if (role === 2) {
    return 'Receptionist';
  }
  if (role === 3) {
    return 'Doctor';
  }
  if (role === 4) {
    return 'Patient';
  }
  return 'Account';
}
