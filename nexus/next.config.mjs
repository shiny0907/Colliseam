/** @type {import('next').NextConfig} */
import createMDX from "@next/mdx";

const nextConfig = {
  reactStrictMode: false, // demo: no double-loading in developer mode
  devIndicators: false, // the dev badge sat on top of the profile button; errors still pop up
  transpilePackages: ["three"],

  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  experimental: {
    // serverActions: false
  },
  images: {
    unoptimized: true, // demo: load pictures directly
    remotePatterns: [
      {
        protocol: "https",
        hostname: "daisyui.com",
        // port: '',
        // pathname: '/account123/**',
      },
      {
        protocol: "https",
        hostname: "**.**.png",
      },
      {
        protocol: "https",
        hostname: "yerinlyysexrpzplasnt.supabase.co",
      },
      {
        protocol: "https",
        hostname: "*",
        pathname: "/**/*.png",
      },
      {
        protocol: "https",
        hostname: "*",
        pathname: "/**/*.jpg",
      },
      {
        protocol: "https",
        hostname: "encrypted-tbn0.gstatic.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

const withMDX = createMDX({
  // Add markdown plugins here, as desired
});

// export default nextConfig;
export default withMDX(nextConfig);
