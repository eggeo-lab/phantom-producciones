import type { Metadata } from "next";
import { getDictionary, LOCALES, type Locale } from "@/i18n";
import { CONTACT, TRACKS } from "@/data/site";
import { GSC_VERIFICATION, IS_PRODUCTION, SITE_URL } from "./env";

export const localePaths = { home: { es: "/es/", en: "/en/" }, privacy: { es: "/es/privacidad/", en: "/en/privacy/" } } satisfies Record<string, Record<Locale, string>>;

/**
 * Indexación, canonical y hreflang existen solo en producción: la URL de revisión nunca se declara definitiva.
 */
export function pageMetadata(lang: Locale, page: keyof typeof localePaths): Metadata {
  const t = getDictionary(lang);
  const title = page === "home" ? t.meta.title : `${t.privacy.title} | Phantom Producciones`;
  const description = page === "home" ? t.meta.description : t.privacy.description;
  const url = (l: Locale) => `${SITE_URL}${localePaths[page][l]}`;
  const image = { url: `${SITE_URL}/media/og-${lang}.jpg`, width: 1200, height: 630, alt: t.meta.ogAlt };
  return {
    title, description, applicationName: "Phantom Producciones",
    robots: IS_PRODUCTION ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
    alternates: IS_PRODUCTION ? { canonical: url(lang), languages: { es: url("es"), en: url("en"), "x-default": url("es") } } : undefined,
    openGraph: { type: "website", siteName: "Phantom Producciones", title, description, url: url(lang), locale: t.ogLocale, alternateLocale: LOCALES.filter((l) => l !== lang).map((l) => getDictionary(l).ogLocale), images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
    verification: GSC_VERIFICATION ? { google: GSC_VERIFICATION } : undefined,
    formatDetection: { telephone: false },
  };
}

/** Datos estructurados: solo hechos confirmados. */
export function jsonLd(lang: Locale) {
  const t = getDictionary(lang), org = `${SITE_URL}/#phantom`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": org, name: "Phantom Producciones", alternateName: "Phantom Prod.", url: `${SITE_URL}/`, logo: `${SITE_URL}/media/brand/logo-1200.webp`, email: CONTACT.email, sameAs: [CONTACT.instagram.url], address: { "@type": "PostalAddress", addressLocality: "Córdoba", addressCountry: "AR" }, description: t.meta.description, knowsLanguage: ["es", "en"],
        hasOfferCatalog: { "@type": "OfferCatalog", name: t.nav.servicios, itemListElement: Object.values(t.services.packs).map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: `${p.name}: ${p.kind}`, description: p.text } })) } },
      { "@type": "WebSite", "@id": `${SITE_URL}/#web`, url: `${SITE_URL}/${lang}/`, name: "Phantom Producciones", inLanguage: t.htmlLang, publisher: { "@id": org } },
      { "@type": "ItemList", name: t.nav.trabajos, itemListElement: TRACKS.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "MusicRecording", name: x.title, url: x.spotify, byArtist: { "@type": "MusicGroup", name: x.artist }, ...(x.album && { inAlbum: { "@type": "MusicAlbum", name: x.album } }) } })) },
      { "@type": "FAQPage", mainEntity: t.faq.items.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })) },
    ],
  };
}
