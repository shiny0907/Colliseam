/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        // serverActions: false
    },
    images: {
        remotePatterns: [
          {
            protocol: 'https',
            hostname: 'daisyui.com',
            // port: '',
            // pathname: '/account123/**',
          },
        ],
      },
    
};

export default nextConfig;
