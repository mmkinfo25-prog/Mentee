import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = `${parsed.operationType?.toUpperCase() || 'DATA'} error on ${parsed.path || 'record'}: ${parsed.error}`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: readable };
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-gutter-xl">
          <div className="max-w-lg w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  error
                </span>
              </div>
              <div>
                <h1 className="font-headline text-headline-md text-light-on-surface">
                  Something went wrong
                </h1>
                <p className="text-body-sm text-light-on-surface-variant">
                  The Crimson Archive workspace encountered a problem.
                </p>
              </div>
            </div>
            <p className="text-body-sm font-mono bg-light-surface-container-low p-gutter-md rounded-md text-light-on-surface break-words">
              {this.state.message}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">Reload workspace</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
