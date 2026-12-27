import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["hankie-until-cassette.ngrok-free.dev", "*.ngrok-free.dev"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
