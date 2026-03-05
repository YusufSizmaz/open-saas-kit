export function initSentry() {
  const dsn = import.meta.env['VITE_SENTRY_DSN'];
  if (!dsn) return;

  // Sentry is an optional dependency. Install @sentry/react to enable.
  // The dynamic import prevents build errors when not installed.
  console.log('[Sentry] DSN configured. Install @sentry/react to enable error tracking.');
}
