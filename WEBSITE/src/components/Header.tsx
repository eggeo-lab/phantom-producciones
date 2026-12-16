"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary, Locale, SectionId } from "@/i18n";
import { LangSwitch } from "./LangSwitch";
import { Logo } from "./ui";

const QUICK: SectionId[] = ["escucha", "trabajos", "servicios", "equipo"];
const FULL: SectionId[] = ["escucha", "trabajos", "servicios", "proceso", "equipo", "faq", "contacto"];

export function Header({ t, lang }: { t: Dictionary; lang: Locale }) {
  const [state, setState] = useState<"top" | "bar" | "hidden">("top");
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null), opener = useRef<HTMLButtonElement>(null), leaving = useRef(false);

  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const read = () => {
      raf = 0;
      const y = window.scrollY, limit = window.innerHeight * 0.9;
      if (y < limit) { setState("top"); last = y; }
      // `last` solo avanza al superar el umbral: así también cuenta un scroll lento.
      else if (Math.abs(y - last) > 6) { setState(y < last ? "bar" : "hidden"); last = y; }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setActive(e.target.id); }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const show = () => { leaving.current = false; menu.current?.showModal(); setOpen(true); };
  const hide = () => menu.current?.close();
  const follow = () => { leaving.current = true; hide(); };
  // Safari no enfoca los botones al tocarlos: el foco se devuelve a mano, salvo al ir a una sección.
  const closed = () => { setOpen(false); if (!leaving.current) opener.current?.focus({ preventScroll: true }); };

  return (
    <>
      <header className="hdr" data-state={state}>
        <a className="hdr__logo" href="#inicio" aria-label={t.a11y.home}><Logo size={200} eager /></a>
        <nav className="hdr__nav" aria-label={t.a11y.nav}>
          {QUICK.map((id) => <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined}>{t.nav[id as keyof typeof t.nav]}</a>)}
        </nav>
        <LangSwitch lang={lang} label={t.a11y.language} />
        <a className="btn btn--sm btn--paper hdr__cta" href="#contacto"><span>{t.nav.cta}</span></a>
        <button ref={opener} type="button" className="hdr__menu" onClick={show} aria-haspopup="dialog" aria-expanded={open} aria-label={t.a11y.openMenu}>{t.nav.menu}</button>
      </header>

      <dialog ref={menu} className="menu" aria-label={t.a11y.nav} onClose={closed}>
        <div className="menu__top">
          <LangSwitch lang={lang} label={t.a11y.language} />
          <button type="button" className="hdr__menu" onClick={hide} aria-label={t.a11y.closeMenu}>{t.nav.close}</button>
        </div>
        <nav aria-label={t.a11y.nav}>
          <ul>{FULL.map((id) => <li key={id}><a href={`#${id}`} onClick={follow}>{t.nav[id as keyof typeof t.nav]}</a></li>)}</ul>
        </nav>
      </dialog>
    </>
  );
}
