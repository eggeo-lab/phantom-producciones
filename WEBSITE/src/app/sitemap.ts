import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n";
import { IS_PRODUCTION, SITE_URL } from "@/lib/env";
import { localePaths } from "@/lib/seo";

export const dynamic = "force-static";
/** Vacío fuera de producción, para no anunciar la URL de revisión. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!IS_PRODUCTION) return [];
  return Object.values(localePaths).flatMap((p) => LOCALES.map((l) => ({ url: `${SITE_URL}${p[l]}`, alternates: { languages: { es: `${SITE_URL}${p.es}`, en: `${SITE_URL}${p.en}` } } })));
}
