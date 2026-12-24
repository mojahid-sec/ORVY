import { AlertCircle, Home, RotateCw } from 'lucide-react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { clearChunkReloadFlag, isDynamicImportError } from '@/src/utils/lazyWithRetry.ts';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const isChunkError = isDynamicImportError(error);

  let errorDetail = 'An unexpected error occurred while loading this page.';
  if (isRouteErrorResponse(error)) {
    errorDetail = `${error.status} ${error.statusText}`;
  } else if (error instanceof Error && error.message) {
    errorDetail = error.message;
  }

  const handleReload = () => {
    clearChunkReloadFlag();
    window.location.reload();
  };

  return (
    <div
      role="alert"
      className="mx-auto flex min-h-[50vh] w-full max-w-xl items-center justify-center py-8"
    >
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {isChunkError ? 'Failed to load page module' : 'Unable to open this page'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {isChunkError
                ? 'A newer version of ORVY may have been deployed or the network connection dropped while downloading this module.'
                : 'Something went wrong while rendering this route.'}
            </p>
            <p className="mt-3 break-words rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-mono text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">
              {errorDetail}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleReload}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                <span>Reload page</span>
              </button>
              <Link
                to="/dashboard"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Return to Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
