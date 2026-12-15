import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

/**
 * Exportación 100 % estática. `NEXT_PUBLIC_BASE_PATH` permite publicar bajo un subdirectorio
 * (GitHub Pages: /phantom-producciones) o en la raíz (producción: vacío).
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Los extractos se publican solo con autorización. Sin los archivos, el comparador avisa en vez de fallar.
const audioReady = existsSync(path.join(import.meta.dirname, "public/media/audio/entendeme-b.mp3"));

const config: NextConfig = {
  env: { NEXT_PUBLIC_AUDIO_READY: audioReady ? "1" : "" },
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
