/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',

  reactCompiler: true,

  poweredByHeader: false,

  reactStrictMode: true,

  experimental: {
    optimizePackageImports: ['react', 'react-dom'],
  },

  headers: async () => [
    {
      source: '/(.*)',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
  ],
};

export default nextConfig;

