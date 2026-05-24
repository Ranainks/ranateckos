/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@printos/shared-types', '@printos/shared-utils'],
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
}

export default nextConfig
