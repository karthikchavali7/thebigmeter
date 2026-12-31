/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // The share image reads its fonts from disk at run time.
    outputFileTracingIncludes: { '/api/card': ['./assets/fonts/**'] },
  },
};
