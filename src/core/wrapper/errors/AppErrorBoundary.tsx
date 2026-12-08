import React, { type PropsWithChildren } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import ErrorFallback from '../../components/errors/ErrorFallback';

type AppErrorBoundaryProps = PropsWithChildren<{
  onError?: (error: unknown, info: { componentStack?: string | null }) => void;
}>;

/**
 * Root error boundary integrating `react-error-boundary` with React Query's
 * `QueryErrorResetBoundary`, so tapping "Try Again" resets both UI & query state.
 */
export function AppErrorBoundary({ children, onError }: AppErrorBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          FallbackComponent={ErrorFallback}
          onReset={reset}
          onError={(err, info) => {
            if (__DEV__) {
              console.error('[AppErrorBoundary]', err, info.componentStack);
            }
            onError?.(err, info);
          }}>
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
