import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("es", "home");

/** Raíz: elige idioma antes del primer pintado (preferencia guardada → navegador → español). */
const pick = `(function(){var b=${JSON.stringify(process.env.NEXT_PUBLIC_BASE_PATH ?? "")},l;try{l=localStorage.getItem("phantom:lang")}catch(e){}if(l!=="es"&&l!=="en"){l=/^en/i.test(navigator.language||"")?"en":"es"}location.replace(b+"/"+l+"/"+location.search+location.hash)})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" style={{ background: "#000" }}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: pick }} />
        <noscript><meta httpEquiv="refresh" content={`0; url=${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/es/`} /></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
