import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Listen, Mini } from "@/components/Listen";
import { Motion } from "@/components/Motion";
import { Contact, Faq, Footer, Manifesto, Process, Services, Team, Works } from "@/components/Sections";
import { WhatsApp } from "@/components/WhatsApp";
import { getDictionary, type Locale } from "@/i18n";
import { jsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  return pageMetadata((await params).lang as Locale, "home");
}

export default async function Page({ params }: PageProps<"/[lang]">) {
  const lang = (await params).lang as Locale, t = getDictionary(lang);
  return (
    <>
      <Header t={t} lang={lang} />
      <main id="contenido">
        <Hero t={t} />
        <Manifesto t={t} />
        <Listen t={t} />
        <Works t={t} />
        <Services t={t} />
        <Process t={t} />
        <Team t={t} />
        <Faq t={t} />
        <Contact t={t} />
      </main>
      <Footer t={t} lang={lang} />
      <Mini t={t} />
      <WhatsApp label={`${t.a11y.whatsapp} (${t.a11y.newTab})`} />
      <Motion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(lang)).replace(/</g, "\\u003c") }} />
    </>
  );
}
