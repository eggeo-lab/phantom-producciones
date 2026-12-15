import type { Metadata } from "next";
import { Footer } from "@/components/Sections";
import { LangSwitch } from "@/components/LangSwitch";
import { Logo } from "@/components/ui";
import { CONTACT } from "@/data/site";
import { getDictionary, type Locale } from "@/i18n";
import { BASE_PATH } from "@/lib/env";
import { localePaths, pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = ({ params }: { params: { lang: string } }) => [{ legal: getDictionary(params.lang as Locale).privacy.slug }];

export async function generateMetadata({ params }: PageProps<"/[lang]/[legal]">): Promise<Metadata> {
  return pageMetadata((await params).lang as Locale, "privacy");
}

export default async function Privacy({ params }: PageProps<"/[lang]/[legal]">) {
  const lang = (await params).lang as Locale, t = getDictionary(lang), p = t.privacy;
  return (
    <>
      <header className="hdr hdr--plain" data-state="top">
        <a className="hdr__logo" href={`${BASE_PATH}/${lang}/`} aria-label={t.a11y.home}><Logo size={200} eager /></a>
        <LangSwitch lang={lang} label={t.a11y.language} paths={localePaths.privacy} />
      </header>
      <main id="contenido" className="legal">
        <div className="wrap">
          <h1 className="h2">{p.title}</h1>
          <dl>{p.blocks.map((b, i) => <div key={b.h}><dt>{b.h}</dt><dd>{b.p}{i === p.blocks.length - 1 && <> <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</>}</dd></div>)}</dl>
          <a className="btn btn--flame" href={`${BASE_PATH}/${lang}/`}><span>{p.back}</span></a>
        </div>
      </main>
      <Footer t={t} lang={lang} paths={localePaths.privacy} />
    </>
  );
}
