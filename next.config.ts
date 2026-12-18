import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.ANATOMIA_STATIC_EXPORT === "1" ? "export" : undefined,
  reactStrictMode: true,
  // Extra host for HMR when testing on a device on the local network.
  allowedDevOrigins: process.env.ANATOMIA_DEV_HOST ? [process.env.ANATOMIA_DEV_HOST] : [],
};

export default nextConfig;
