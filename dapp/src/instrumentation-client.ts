import posthog from 'posthog-js';

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

if (token && host) {
  posthog.init(token, {
    // Proxied through the rewrites in next.config.js
    api_host: '/ingest',
    // The PostHog app for the same region as the ingestion host
    ui_host: host.replace('.i.posthog.com', '.posthog.com'),
    defaults: '2026-08-30',
    // Sends the distinct and session ids to this app's own API routes only
    tracing_headers: [window.location.hostname],
    capture_exceptions: true,
    debug: process.env.NODE_ENV === 'development',
  });

  // Email links sit in many server components, so one listener covers them all.
  document.addEventListener('click', (event) => {
    const link =
      event.target instanceof Element
        ? event.target.closest('a[href^="mailto:"]')
        : null;
    if (!link) return;
    const href = link.getAttribute('href') ?? '';
    posthog.capture('contact_link_clicked', {
      // The prefilled subject says which path the visitor is interested in
      subject: new URLSearchParams(href.split('?')[1]).get('subject'),
    });
  });
} else if (process.env.NODE_ENV === 'development') {
  const missing = token
    ? 'NEXT_PUBLIC_POSTHOG_HOST'
    : 'NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN';
  // eslint-disable-next-line no-console
  console.error(
    `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`
  );
}
