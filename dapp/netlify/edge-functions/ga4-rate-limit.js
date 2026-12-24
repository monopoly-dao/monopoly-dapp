// Second narrow Netlify code-based rule (the first is newsletter).
export const config = {
  path: '/api/analytics/ga4',
  rateLimit: {
    windowLimit: 60,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};
export default async function ga4RateLimit(_request, context) {
  const response = await context.next();
  response.headers.set('X-GA4-Guard', '1');
  return response;
}
