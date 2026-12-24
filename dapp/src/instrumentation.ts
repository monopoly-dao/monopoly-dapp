import type { Instrumentation } from 'next';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Creating the client starts capture of uncaught exceptions and rejections.
    const { getPostHogClient } = await import('@/lib/posthog-server');
    getPostHogClient();
  }
}

// Next.js calls this for errors thrown by Server Components, Route Handlers and
// Server Actions.
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context
) => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { getPostHogClient } = await import('@/lib/posthog-server');
    await getPostHogClient()
      ?.captureExceptionImmediate(error, {
        properties: {
          method: request.method,
          // The route pattern, so no ids or query strings are sent
          route: context.routePath,
          route_type: context.routeType,
        },
      })
      .catch(() => undefined);
  }
};
