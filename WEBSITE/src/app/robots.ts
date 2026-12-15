import type { MetadataRoute } from "next";
import { IS_PRODUCTION, SITE_URL } from "@/lib/env";

export const dynamic = "force-static";
/** En revisión no se bloquea el rastreo: los buscadores necesitan leer el noindex de cada página. */
export default function robots(): MetadataRoute.Robots {
  return IS_PRODUCTION ? { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` } : { rules: { userAgent: "*", allow: "/" } };
}
