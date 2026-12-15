import type { NextConfig } from "next";

/**
 * Exportación 100 % estática. `NEXT_PUBLIC_BASE_PATH` permite publicar bajo un subdirectorio
 * (GitHub Pages: /phantom-producciones) o en la raíz (producción: vacío).
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  experimental: { globalNotFound: true },
  turbopack: { root: import.meta.dirname },
};

export default config;
