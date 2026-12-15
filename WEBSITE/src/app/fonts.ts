import localFont from "next/font/local";

/** Anton: tipografía del wordmark original (SIL OFL). */
export const anton = localFont({ src: "../fonts/Anton-Regular.woff2", weight: "400", variable: "--font-anton", display: "swap", fallback: ["Impact", "Haettenschweiler", "Arial Narrow Bold", "sans-serif"], adjustFontFallback: "Arial" });
/** Archivo: grotesca variable de Omnibus-Type, Buenos Aires (SIL OFL). */
export const archivo = localFont({ src: "../fonts/Archivo-var.woff2", weight: "400 700", variable: "--font-archivo", display: "swap", declarations: [{ prop: "font-stretch", value: "75% 100%" }], fallback: ["Helvetica Neue", "Arial", "sans-serif"] });
export const fontVars = `${anton.variable} ${archivo.variable}`;
