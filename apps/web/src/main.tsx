import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { initSentry } from './lib/sentry';
import App from './App';
import './styles/globals.css';

// Initialize Sentry (no-op if VITE_SENTRY_DSN not set)
initSentry();

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
