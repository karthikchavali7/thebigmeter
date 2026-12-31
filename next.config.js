/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Earlier addresses of this site.
  async redirects() {
    return ['wattstrology.vercel.app', 'bijli-kundli.vercel.app'].map((host) => ({
      source: '/:path*', has: [{ type: 'host', value: host }], destination: 'https://thebigmeter.vercel.app/', permanent: true,
    }));
  },
  experimental: {
    // The share image reads its fonts from disk at run time.
    outputFileTracingIncludes: { '/api/og': ['./assets/fonts/**'] },
  },
};
