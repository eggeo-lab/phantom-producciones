import { es, type Dictionary } from "./es";
import { en } from "./en";

export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "es";
export const LOCALE_KEY = "phantom:lang";

const dictionaries: Record<Locale, Dictionary> = { es, en };
export const getDictionary = (lang: Locale): Dictionary => dictionaries[lang];
export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);
export type { Dictionary };

export const SECTIONS = ["manifiesto", "escucha", "trabajos", "servicios", "proceso", "equipo", "faq", "contacto"] as const;
export type SectionId = (typeof SECTIONS)[number];
