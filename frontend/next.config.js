/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // SSR is the default for the App Router; `output: 'standalone'` keeps the
  // production bundle small enough to be served by PM2 on the deploy host.
  output: 'standalone',
  poweredByHeader: false,
  images: {
    // Product imagery is served from the Lemana PRO CDN.
    remotePatterns: [{ protocol: 'https', hostname: '**.lemanapro.ru' }],
  },
};

module.exports = nextConfig;
