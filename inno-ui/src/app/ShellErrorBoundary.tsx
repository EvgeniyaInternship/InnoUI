import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { homePath } from '@/shared/config/routes';
import { ErrorFallback } from '@/shared/ui/error-fallback/ErrorFallback';
import { isChunkLoadError, reloadPage } from './chunk-load-error';
import { PageMain, PageRoot } from './ClinicApp.styles';

type ShellErrorBoundaryProps = {
  children: ReactNode;
};

type ShellErrorBoundaryState = {
  hasError: boolean;
  error: unknown;
};

export class ShellErrorBoundary extends Component<
  ShellErrorBoundaryProps,
  ShellErrorBoundaryState
> {
  state: ShellErrorBoundaryState = { hasError: false, error: undefined };

  static getDerivedStateFromError(error: unknown): ShellErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error(error, info.componentStack);
  }

  retry = (): void => {
    if (isChunkLoadError(this.state.error)) {
      reloadPage();
      return;
    }
    this.setState({ hasError: false, error: undefined });
  };

  goHome = (): void => {
    window.location.assign(homePath);
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <PageRoot>
          <PageMain>
            <ErrorFallback onRetry={this.retry} onHome={this.goHome} />
          </PageMain>
        </PageRoot>
      );
    }
    return this.props.children;
  }
}
