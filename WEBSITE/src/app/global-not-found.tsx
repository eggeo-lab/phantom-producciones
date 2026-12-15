import type { Metadata } from "next";
import { Logo } from "@/components/ui";
import { getDictionary } from "@/i18n";
import { BASE_PATH } from "@/lib/env";
import { fontVars } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "404 | Phantom Producciones", robots: { index: false } };

export default function NotFound() {
  const es = getDictionary("es"), en = getDictionary("en");
  return (
    <html lang="es-AR" className={fontVars}>
      <body>
        <main className="lost">
          <a className="hdr__logo" href={`${BASE_PATH}/es/`} aria-label={es.a11y.home}><Logo size={200} eager /></a>
          <h1 className="h1">{es.notFound.title}</h1>
          <p className="lead">{es.notFound.text}</p>
          <p><a className="btn btn--flame" href={`${BASE_PATH}/es/`}><span>{es.notFound.cta}</span></a></p>
          <p lang="en">{en.notFound.title} <a className="link" href={`${BASE_PATH}/en/`}>{en.notFound.cta}</a></p>
        </main>
      </body>
    </html>
  );
}
