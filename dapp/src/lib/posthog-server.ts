import { PostHog } from 'posthog-node';

let posthogClient: PostHog | null = null;
let hasWarnedMissingConfig = false;

export function getPostHogClient(): PostHog | null {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

  if (!token || !host) {
    if (!hasWarnedMissingConfig && process.env.NODE_ENV !== 'production') {
      hasWarnedMissingConfig = true;
      const missing = token
        ? 'NEXT_PUBLIC_POSTHOG_HOST'
        : 'NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN';
      // eslint-disable-next-line no-console
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`
      );
    }
    return null;
  }

  if (!posthogClient) {
    // Route handlers are short-lived: send immediately and keep the wait short.
    posthogClient = new PostHog(token, {
      host,
      flushAt: 1,
      flushInterval: 0,
      requestTimeout: 2000,
      fetchRetryCount: 0,
      enableExceptionAutocapture: true,
    });
  }

  return posthogClient;
}
