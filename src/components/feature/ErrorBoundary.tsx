// =============================================================================
// GarageFlow — Public Error Boundary
// =============================================================================
// Catches unexpected rendering errors on public pages.
// Shows a branded fallback with retry, support link, and safe reference ID.
// Never exposes raw stack traces, secrets or internal identifiers.
// Records error events via the monitoring edge function.

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { logger, generateErrorReference, recordErrorEvent, generateCorrelationId } from '@/lib/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorReference: string | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  private correlationId: string;

  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorReference: null };
    this.correlationId = generateCorrelationId();
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    const errorReference = generateErrorReference();
    return { hasError: true, error, errorReference };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    const { errorReference } = this.state;
    const route = window.location.pathname;

    // Log structured error — never expose component stack in production
    logger.error(`React render error: ${error.message}`, {
      category: 'frontend',
      route,
      correlationId: this.correlationId,
      data: import.meta.env.DEV
        ? { componentStack: info.componentStack?.substring(0, 500) }
        : undefined,
    });

    // Record the error event server-side
    recordErrorEvent({
      severity: 'error',
      source: 'frontend',
      category: 'react_render_error',
      route,
      message: error.message,
      correlationId: this.correlationId,
      errorReference: errorReference || undefined,
    });
  }

  handleRetry = () => {
    this.correlationId = generateCorrelationId();
    this.setState({ hasError: false, error: null, errorReference: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const ref = this.state.errorReference;

      return (
        <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-full bg-background-100">
              <i className="ri-error-warning-line text-3xl text-foreground-400"></i>
            </div>
            <h1 className="text-xl font-bold text-foreground-950 font-heading mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-foreground-600 leading-relaxed mb-2">
              An unexpected error occurred while loading this page. Please try again, or visit our
              Support Centre if the problem persists.
            </p>
            {ref && (
              <p className="text-xs text-foreground-400 mb-8 font-mono">
                Reference: {ref}
              </p>
            )}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleRetry}
                className="px-5 py-2.5 text-sm font-semibold bg-primary-500 text-background-50 rounded-md hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer"
              >
                Try again
              </button>
              <Link
                to="/support"
                className="px-5 py-2.5 text-sm font-medium text-foreground-700 border border-background-200 rounded-md hover:bg-background-100 transition-colors whitespace-nowrap"
              >
                Visit Support
              </Link>
              <Link
                to="/"
                className="px-5 py-2.5 text-sm font-medium text-foreground-500 hover:text-foreground-700 transition-colors whitespace-nowrap"
              >
                Go to Homepage
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}