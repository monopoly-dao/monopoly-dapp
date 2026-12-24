// PostHog reverse proxy target, from the region in NEXT_PUBLIC_POSTHOG_HOST
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim().replace(
  /\/$/,
  ''
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    dirs: ['src'],
  },
  // Preserve non-streamed metadata behaviour for link previews and crawlers.
  htmlLimitedBots: /.*/,
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/v0/b/monopoly-dao.appspot.com/o/**',
      },
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/v0/b/settley-co.firebasestorage.app/o/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/dpoygzdfl/image/upload/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/aida-public/**',
      },
    ],
    // domains: [
    //   'images.pexels.com',
    //   'lh3.googleusercontent.com',
    //   'img.freepik.com',
    //   'firebasestorage.googleapis.com',
    // ],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        fs: false, // Prevent inclusion of 'fs' module on the client
        path: false, // Prevent inclusion of 'path' module on the client
      };
    }
    return config;
  },
  async rewrites() {
    if (!posthogHost) return [];
    const assetHost = posthogHost.replace(
      '.i.posthog.com',
      '-assets.i.posthog.com'
    );
    return [
      {
        source: '/ingest/static/:path*',
        destination: `${assetHost}/static/:path*`,
      },
      {
        source: '/ingest/array/:path*',
        destination: `${assetHost}/array/:path*`,
      },
      {
        source: '/ingest/:path*',
        destination: `${posthogHost}/:path*`,
      },
    ];
  },
  // Required for PostHog's trailing slash API requests
  skipTrailingSlashRedirect: true,
};

module.exports = nextConfig;
