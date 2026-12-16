export type SiteEnv = "development" | "staging" | "production";

export const SITE_ENV = (process.env.NEXT_PUBLIC_SITE_ENV ?? "development") as SiteEnv;
export const IS_PRODUCTION = SITE_ENV === "production";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** El formulario envía consultas reales solo si la web publicada se compila con NEXT_PUBLIC_FORM_MODE=live. En desarrollo, nunca. */
export const FORM_LIVE = SITE_ENV !== "development" && process.env.NEXT_PUBLIC_FORM_MODE === "live";
export const FORMSPREE_ENDPOINT = "https://formspree.io/f/xzeggqvq";

export const GA_ID = IS_PRODUCTION ? (process.env.NEXT_PUBLIC_GA_ID ?? "") : "";
export const GSC_VERIFICATION = IS_PRODUCTION ? (process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? "") : "";

/** Se calcula al compilar (next.config.ts): ¿están los extractos en public/media/audio? */
export const AUDIO_READY = process.env.NEXT_PUBLIC_AUDIO_READY === "1";

/** Ruta pública de un archivo de /public, con el subdirectorio de publicación incluido. */
export const asset = (path: string) => `${BASE_PATH}${path}`;
