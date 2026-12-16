import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { ErrorActions, ErrorSection } from './ErrorFallback.styles';

type ErrorFallbackProps = {
  onRetry: () => void;
  onHome: () => void;
  detail?: string;
};

export function ErrorFallback({ onRetry, onHome, detail }: ErrorFallbackProps) {
  return (
    <ErrorSection role="alert">
      <Typography variant="h4" component="h1">
        This page could not be shown.
      </Typography>
      <Typography color="text.secondary">
        {detail ?? 'Something unexpected happened. Try again, or go back home.'}
      </Typography>
      <ErrorActions>
        <Button
          type="button"
          variant="contained"
          startIcon={<RefreshOutlinedIcon />}
          onClick={onRetry}
        >
          Try again
        </Button>
        <Button
          type="button"
          variant="outlined"
          startIcon={<ArrowBackOutlinedIcon />}
          onClick={onHome}
        >
          Back to home
        </Button>
      </ErrorActions>
    </ErrorSection>
  );
}
