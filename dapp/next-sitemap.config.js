/**
 * @type {import('next-sitemap').IConfig}
 * @see https://github.com/iamvishnusankar/next-sitemap#readme
 */
const fs = require('node:fs');
const path = require('node:path');
const reviewedArticles = require('./src/lib/articles/review-policy.json');
const editorialArticles = require('./src/lib/articles/editorial-articles.json');

module.exports = {
  // !STARTERCONF Change the siteUrl
  /** Without additional '/' on the end, e.g. https://theodorusclarence.com */
  siteUrl: 'https://settley.co',
  generateRobotsTxt: true,
  autoLastmod: false,
  exclude: [
    '/login',
    '/login2',
    '/signup',
    '/reset-password',
    '/dashboard',
    '/dashboard/*',
    '/portfolio',
    '/portfolio/*',
    '/wishlist',
    '/wishlist/*',
  ],
  robotsTxtOptions: {
    policies: [{ userAgent: '*', allow: '/' }],
  },

  transform: async (config, path) => {
    return {
      loc: path, // => this will be exported as http(s)://<config.siteUrl>/<path>
      changefreq: config.changefreq,
      priority: config.priority,
      lastmod:
        editorialArticles.find((entry) => path === `/articles/${entry.slug}`)
          ?.updatedAt ||
        reviewedArticles.find(
          (entry) => path === `/articles/${entry.historicalSlug}`
        )?.sourceUpdatedAt,
      alternateRefs: config.alternateRefs ?? [],
    };
  },
  additionalPaths: async (config) => {
    const existingPaths = [
      '/',
      '/listings',
      '/listing/silver-001',
      '/faqs',
      '/protocol',
      '/vaults',
      '/articles',
      '/property',
      '/precious-metals',
      '/raise-capital',
      '/lending',
    ].filter((route) =>
      fs.existsSync(
        path.join(__dirname, 'src/app/(grouped-layout)', route, 'page.tsx')
      )
    );
    const articlePaths = reviewedArticles.map(
      (entry) => `/articles/${entry.historicalSlug}`
    );
    return Promise.all(
      [
        ...existingPaths,
        ...articlePaths,
        ...editorialArticles.map((entry) => `/articles/${entry.slug}`),
      ].map((route) => config.transform(config, route))
    );
  },
};
