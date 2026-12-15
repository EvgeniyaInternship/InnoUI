import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { homePath } from '@/shared/config/routes';
import { ErrorFallback } from '@/shared/ui/error-fallback/ErrorFallback';
import { PageMain, PageRoot } from './ClinicApp.styles';

type ShellErrorBoundaryProps = {
  children: ReactNode;
};

type ShellErrorBoundaryState = {
  hasError: boolean;
};

export class ShellErrorBoundary extends Component<
  ShellErrorBoundaryProps,
  ShellErrorBoundaryState
> {
  state: ShellErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ShellErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error(error, info.componentStack);
  }

  retry = (): void => {
    this.setState({ hasError: false });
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
