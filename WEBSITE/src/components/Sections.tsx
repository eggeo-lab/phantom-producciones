import { CONTACT, STUDIO, TRACKS, type PackId } from "@/data/site";
import type { Dictionary, Locale, SectionId } from "@/i18n";
import { BASE_PATH } from "@/lib/env";
import { Excerpt } from "./Excerpt";
import { Form } from "./Form";
import { HalftonePhoto } from "./HalftonePhoto";
import { LangSwitch } from "./LangSwitch";
import { PackLink } from "./PackLink";
import { Print } from "./Print";
import { ProcessWave } from "./ProcessWave";
import { Edge, Logo, Out, Photo, StarMark } from "./ui";

type P = { t: Dictionary };

export function Manifesto({ t }: P) {
  const m = t.manifesto;
  return (
    <section id="manifiesto" className="manifesto">
      <Edge id="e-blue" color="var(--color-blue)" />
      <div className="wrap manifesto__grid">
        <h2 className="h2 manifesto__title" data-lines>{m.title[0]} <span>{m.title[1]}</span></h2>
        <HalftonePhoto src="/media/photo/ht-joaquin.webp" alt={m.portrait} ratio={660 / 880} className="manifesto__photo" />
        <p className="lead manifesto__lead">{m.lead}</p>
        <ul className="manifesto__points">{m.points.map((p) => <li key={p} data-ink>{p}</li>)}</ul>
      </div>
    </section>
  );
}

export function Works({ t }: P) {
  const w = t.works;
  return (
    <section id="trabajos" className="works">
      <Edge id="e-paper" color="var(--color-paper)" />
      <div className="wrap">
        <div className="works__head"><h2 className="h2" data-lines>{w.title}</h2><p>{w.note}</p></div>
        <ul className="works__grid">
          {TRACKS.map((x) => (
            <li key={x.slug} className="work">
              <div className="work__print" data-wipe><Print slug={x.slug} ink={x.ink[0]} ground={x.ink[1]} /><Excerpt slug={x.slug} title={x.title} play={w.excerpt} stop={w.stop} loading={t.listen.loading} /></div>
              <h3>{x.title}</h3>
              <p className="work__meta"><b>{x.artist}</b><span>{x.album ? <><cite>{x.album}</cite>, {x.year}</> : x.year}</span><span>{w.credit}</span>{x.guests && <span>{w.guests} {x.guests.join(` ${w.and} `)}</span>}</p>
              <Out href={x.spotify} label={t.a11y.newTab}>{w.spotify}</Out>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PACKS: { id: Exclude<PackId, "custom">; from: number }[] = [{ id: "winslow", from: 3 }, { id: "swan", from: 2 }, { id: "phantom", from: 0 }];

export function Services({ t }: P) {
  const s = t.services;
  return (
    <section id="servicios" className="services">
      <Edge id="e-black" color="var(--color-ink)" />
      <div className="wrap services__board">
        <div className="services__head"><h2 className="h2" data-lines>{s.title}</h2><p className="lead">{s.lead}</p></div>
        <ol className="stages" aria-hidden="true">{s.stages.map((x) => <li key={x}>{x}</li>)}</ol>
        {PACKS.map(({ id, from }) => {
          const p = s.packs[id];
          return (
            <article key={id} className={`pack pack--${id}`} data-clip>
              <div className="pack__steps" role="img" aria-label={`${s.stagesLabel}: ${s.stages.slice(from).join(", ")}`}>{s.stages.map((x, i) => <i key={x} data-on={i >= from} />)}</div>
              <h3>{p.name}</h3>
              <div className="pack__body">
                <p className="pack__kind">{p.kind}</p>
                <p className="pack__text">{p.text}</p>
                <ul>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
                <PackLink pack={id} label={`${s.cta}: ${p.name}`}>{s.cta}</PackLink>
              </div>
            </article>
          );
        })}
        <div className="custom"><h3>{s.custom.title}</h3><p>{s.custom.text}</p><PackLink pack="custom" label={s.custom.cta} className="btn btn--line">{s.custom.cta}</PackLink></div>
      </div>
    </section>
  );
}

export function Process({ t }: P) {
  const p = t.process;
  return (
    <section id="proceso" className="process">
      <Edge id="e-sky" color="var(--color-sky)" />
      <div className="wrap process__grid">
        <div className="process__side"><h2 className="h2" data-lines>{p.title}</h2><p className="lead">{p.lead}</p><ProcessWave label={p.wave} /></div>
        <ol className="process__steps">{p.steps.map((s, i) => <li key={s.title}><b aria-hidden="true">{i + 1}</b><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
      </div>
    </section>
  );
}

const Bio = ({ p }: { p: { name: string; role: string; text: string } }) => <figcaption><h3>{p.name}</h3><p className="person__role">{p.role}</p><p>{p.text}</p></figcaption>;

export function Team({ t }: P) {
  const m = t.team, { colo, joaquin, santiago } = m.people;
  return (
    <section id="equipo" className="team">
      <Edge id="e-black2" color="var(--color-ink)" />
      <div className="wrap team__head"><h2 className="h2" data-lines>{m.title}</h2><p className="lead">{m.lead}</p></div>
      <div className="team__grid">
        <figure className="person person--colo"><div className="person__frame" data-wipe><Photo name="colo" widths={[640, 1200, 2000]} ratio={[2000, 1335]} alt={colo.alt} sizes="(max-width: 760px) 100vw, 68vw" /></div><Bio p={colo} /></figure>
        <figure className="person person--joaquin"><div className="person__frame" data-wipe><Photo name="joaquin" widths={[480, 960]} ratio={[960, 1280]} alt={joaquin.alt} sizes="(max-width: 760px) 80vw, 36vw" /></div><Bio p={joaquin} /></figure>
        <figure className="person person--santiago"><div className="person__frame" data-wipe><Photo name="santiago" widths={[640, 1200]} ratio={[1600, 1225]} alt={santiago.alt} sizes="(max-width: 760px) 100vw, 46vw" /></div><Bio p={santiago} /></figure>
      </div>
    </section>
  );
}

export function Faq({ t }: P) {
  return (
    <section id="faq" className="faq">
      <Edge id="e-paper2" color="var(--color-paper)" />
      <div className="wrap faq__grid">
        <h2 className="h2" data-lines>{t.faq.title}</h2>
        <div className="faq__list">
          {t.faq.items.map((i) => <details key={i.q} name="faq"><summary><h3>{i.q}</h3><StarMark className="faq__mark" /></summary><p>{i.a}</p></details>)}
        </div>
      </div>
    </section>
  );
}

export function Contact({ t }: P) {
  const c = t.contact;
  return (
    <section id="contacto" className="contact">
      <Edge id="e-brick" color="var(--color-brick)" />
      <div className="wrap contact__grid">
        <h2 className="h1 contact__title" data-lines>{c.title}</h2>
        <div className="contact__side">
          <p className="lead">{c.lead}</p>
          <p>{c.pay}</p>
          <div className="contact__direct">
            <p>{c.direct}</p>
            <Out href={CONTACT.whatsapp.url} label={t.a11y.newTab}>WhatsApp {CONTACT.whatsapp.label}</Out>
            <a className="link" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <Out href={CONTACT.instagram.url} label={t.a11y.newTab}>Instagram {CONTACT.instagram.handle}</Out>
          </div>
        </div>
        <Form t={t} />
      </div>
    </section>
  );
}

const FOOT: SectionId[] = ["manifiesto", "escucha", "trabajos", "servicios", "proceso", "equipo", "faq", "contacto"];

export function Footer({ t, lang, paths }: P & { lang: Locale; paths?: Record<Locale, string> }) {
  const home = paths ? `${BASE_PATH}/${lang}/` : "";
  return (
    <footer className="foot">
      {!paths && <Edge id="e-paper3" color="var(--color-paper)" />}
      <div className="wrap foot__grid">
        <div className="foot__logo"><Logo size={1200} alt="Phantom Prod." /></div>
        <nav aria-label={t.a11y.footerNav}><h2>{t.footer.sections}</h2><ul>{FOOT.map((id) => <li key={id}><a href={`${home}#${id}`}>{t.nav[id]}</a></li>)}</ul></nav>
        <div>
          <h2>{t.footer.contact}</h2>
          <ul>
            <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
            <li><a href={CONTACT.whatsapp.url} target="_blank" rel="noopener noreferrer">WhatsApp {CONTACT.whatsapp.label}<span className="sr-only"> ({t.a11y.newTab})</span></a></li>
            <li><a href={CONTACT.instagram.url} target="_blank" rel="noopener noreferrer">{CONTACT.instagram.handle}<span className="sr-only"> ({t.a11y.newTab})</span></a></li>
            <li>{t.hero.place}</li>
          </ul>
        </div>
        <div className="foot__end">
          <p>© {new Date().getFullYear()} {t.footer.rights}</p>
          <a href={`${BASE_PATH}/${lang}/${t.privacy.slug}/`}>{t.footer.privacy}</a>
          <a href={STUDIO.url} target="_blank" rel="noopener">{t.footer.credit} {STUDIO.name}<span className="sr-only"> ({t.a11y.newTab})</span></a>
          <LangSwitch lang={lang} label={t.a11y.language} paths={paths} />
        </div>
      </div>
    </footer>
  );
}
