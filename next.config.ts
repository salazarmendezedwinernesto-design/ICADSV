import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import path from "path";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  devIndicators: false,
  output: "export", // genera la carpeta /out para Firebase Hosting
  trailingSlash: true, // /EDC -> /EDC/index.html
  images: { unoptimized: true }, // next/image sin servidor de optimización
  turbopack: {
    root: path.join(__dirname),
  },
};

export default withNextIntl(nextConfig);
