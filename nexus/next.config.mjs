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
          {
            protocol: 'https',
            hostname: '**.**.png'
          }
        ],
        loader: 'custom',
        loaderFile: './supabase-image-loader.js',

      },
    
};

export default nextConfig;
