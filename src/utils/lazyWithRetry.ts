import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

const CHUNK_RELOAD_KEY = 'orvy:chunk-reload-ts';
const RELOAD_COOLDOWN_MS = 15_000;

export function isDynamicImportError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  const msg = error.message.toLowerCase();
  return (
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('loading chunk') ||
    error.name === 'ChunkLoadError'
  );
}

function tryOneTimeReloadForStaleChunk(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    const raw = window.sessionStorage.getItem(CHUNK_RELOAD_KEY);
    const lastTs = raw ? Number(raw) : 0;
    const now = Date.now();
    if (Number.isFinite(lastTs) && lastTs > 0 && now - lastTs < RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export function clearChunkReloadFlag(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  } catch {
    // Ignore restricted sessionStorage errors.
  }
}

/**
 * Wraps React.lazy with one-time automatic reload recovery when a browser
 * holds a stale cached index.html after a new GitHub Pages deployment.
 * Never swallows or hides persistent errors — rethrows so RouteErrorBoundary
 * displays the exact failure message and manual retry controls.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>
): LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      const module = await importer();
      clearChunkReloadFlag();
      return module;
    } catch (error) {
      if (isDynamicImportError(error) && tryOneTimeReloadForStaleChunk()) {
        // Keep Suspense fallback visible briefly while the browser reloads;
        // reject after 5s if the reload is blocked or canceled so the error boundary shows.
        return new Promise<{ default: T }>((_, reject) => {
          window.setTimeout(() => reject(error), 5000);
        });
      }
      throw error;
    }
  });
}
