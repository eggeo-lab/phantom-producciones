"use client";

import type { MouseEvent } from "react";
import { LOCALE_KEY, LOCALES, type Locale } from "@/i18n";
import { BASE_PATH } from "@/lib/env";

/** Cambia de idioma conservando la sección que se está leyendo y recuerda la preferencia. */
export function LangSwitch({ lang, label, paths }: { lang: Locale; label: string; paths?: Record<Locale, string> }) {
  const go = (e: MouseEvent<HTMLAnchorElement>, to: Locale) => {
    try { localStorage.setItem(LOCALE_KEY, to); } catch {}
    if (paths) return;
    const mid = window.innerHeight / 2;
    const here = [...document.querySelectorAll<HTMLElement>("main > section[id]")].find((s) => { const b = s.getBoundingClientRect(); return b.top <= mid && b.bottom > mid; });
    if (here && here.id !== "inicio") e.currentTarget.hash = here.id;
  };
  return (
    <div className="lang" role="group" aria-label={label}>
      {LOCALES.map((l) => (
        <a key={l} href={`${BASE_PATH}${paths?.[l] ?? `/${l}/`}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined} onClick={(e) => go(e, l)}>{l.toUpperCase()}<span className="sr-only"> {l === "es" ? "Español" : "English"}</span></a>
      ))}
    </div>
  );
}
