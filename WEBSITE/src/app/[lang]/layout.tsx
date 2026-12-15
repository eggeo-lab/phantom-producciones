import type { Viewport } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { getDictionary, isLocale, LOCALES } from "@/i18n";
import { GA_ID } from "@/lib/env";
import { fontVars } from "../fonts";
import "../globals.css";

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default async function Layout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <html lang={t.htmlLang} className={fontVars} suppressHydrationWarning>
      <head>
        {/* Antes del primer pintado: reserva el recorrido del hero solo si habrá movimiento */}
        <script dangerouslySetInnerHTML={{ __html: `matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.classList.add("motion")` }} />
      </head>
      <body>
        <a className="skip" href="#contenido">{t.a11y.skip}</a>
        {children}
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
            <Script id="ga" strategy="lazyOnload">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${GA_ID}",{anonymize_ip:true});`}</Script>
          </>
        )}
      </body>
    </html>
  );
}
