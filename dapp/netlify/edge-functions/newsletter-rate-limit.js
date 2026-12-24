// Edge-wide, per-IP and domain counters maintained by Netlify, not by each
// isolated Next.js process. This path has one code-based rate-limit rule.
// https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/
export const config = {
  path: '/api/newsletter',
  rateLimit: {
    windowLimit: 5,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};

export default async function newsletterRateLimit(_request, context) {
  const response = await context.next();
  // Non-sensitive deployment smoke marker. The limit is enforced before the
  // edge function by Netlify and does not forward blocked requests.
  response.headers.set('X-Newsletter-Guard', '1');
  return response;
}
