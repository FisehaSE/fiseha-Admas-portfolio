import type { NextConfig } from "next";
import { siteBasePath } from "./data/portfolio";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: siteBasePath,
  images: { unoptimized: true },
  experimental: { useTypeScriptCli: false },
};

export default nextConfig;
