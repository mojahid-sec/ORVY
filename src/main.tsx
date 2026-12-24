import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.tsx';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root mount element "#root" was not found.');
}

function renderBootFallback(container: HTMLElement, error: unknown): void {
  const message =
    error instanceof Error && error.message
      ? error.message
      : 'An unexpected error prevented ORVY from starting.';
  container.replaceChildren();
  const wrapper = document.createElement('div');
  wrapper.style.cssText =
    'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#F7F5EF;color:#0f172a;font-family:system-ui,-apple-system,sans-serif;';
  const card = document.createElement('div');
  card.style.cssText =
    'max-width:520px;width:100%;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;';
  const title = document.createElement('h1');
  title.textContent = 'ORVY could not start';
  title.style.cssText = 'margin:0 0 8px;font-size:18px;font-weight:700;';
  const detail = document.createElement('p');
  detail.textContent = message;
  detail.style.cssText =
    'margin:0 0 16px;padding:10px 12px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-size:12px;font-family:monospace;word-break:break-word;';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Reload page';
  button.style.cssText =
    'padding:10px 16px;border-radius:8px;border:none;background:#047857;color:#ffffff;font-size:14px;font-weight:600;cursor:pointer;';
  button.addEventListener('click', () => window.location.reload());
  card.append(title, detail, button);
  wrapper.append(card);
  container.append(wrapper);
}

const mountTarget: HTMLElement = rootElement;
let bootFallbackShown = false;

function handleBootError(error: unknown): void {
  if (bootFallbackShown || mountTarget.hasChildNodes()) {
    return;
  }
  bootFallbackShown = true;
  console.error('ORVY failed to mount:', error);
  renderBootFallback(mountTarget, error);
}

const onWindowError = (event: ErrorEvent) => {
  handleBootError(event.error ?? event.message);
};

const onUnhandledRejection = (event: PromiseRejectionEvent) => {
  handleBootError(event.reason);
};

window.addEventListener('error', onWindowError);
window.addEventListener('unhandledrejection', onUnhandledRejection);

try {
  createRoot(mountTarget).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
  // Remove pre-mount listeners after React commits its initial tree.
  window.setTimeout(() => {
    if (mountTarget.hasChildNodes()) {
      window.removeEventListener('error', onWindowError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    }
  }, 0);
} catch (error) {
  handleBootError(error);
}
