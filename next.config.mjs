/** @type {import('next').NextConfig} */
const nextConfig = {
  // output: "export" removed so /api/* routes work (login/signin proxy). Use "next build" + "next start" for deployment.
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig