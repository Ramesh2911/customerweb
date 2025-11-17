/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: process.env.BASEPATH,
  reactStrictMode: false,
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value:
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://translate.google.com https://translate.googleapis.com *.google.com *.googleapis.com; frame-src 'self' https://translate.google.com https://translate.googleapis.com *.google.com; connect-src 'self' https://translate.google.com https://translate.googleapis.com *.google.com *.googleapis.com https://api.jigsawstack.com; style-src 'self' 'unsafe-inline' https://translate.googleapis.com *.googleapis.com;"
          }
        ]
      }
    ]
  },
  i18n: {
    locales: ['en', 'pt'],
    defaultLocale: 'en',
    localeDetection: false
  },
  async rewrites() {
    return [
      {
        source: '/asset/:path*',
        destination: '/api/local-asset/:path*'
      }
    ]
  }
}

export default nextConfig
