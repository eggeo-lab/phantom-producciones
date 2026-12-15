"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n";
import { asset, AUDIO_READY } from "@/lib/env";
import { reducedMotion } from "@/lib/halftone";
import { Arrow, Photo, PlayIcon } from "./ui";

const SHOTS = [
  { id: "santiago", widths: [960, 1400, 2000], ratio: [2000, 1531] },
  { id: "colo", widths: [960, 1400, 2000], ratio: [2000, 1335] },
  { id: "joaquin", widths: [960], ratio: [960, 1280] },
] as const;

/** El ojo de la máscara. Cada parpadeo cambia el plano; al hacer scroll se atraviesa la máscara. */
export function Hero({ t }: { t: Dictionary }) {
  const [shot, setShot] = useState(0);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const eye = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const id = window.setTimeout(() => setReady(true), 2200);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!ready || paused) return;
    let t2 = 0;
    const id = window.setInterval(() => {
      if (document.hidden || window.scrollY > window.innerHeight * 0.5) return;
      eye.current?.classList.add("is-shut");
      t2 = window.setTimeout(() => { setShot((s) => (s + 1) % SHOTS.length); eye.current?.classList.remove("is-shut"); }, 190);
    }, 4200);
    return () => { clearInterval(id); clearTimeout(t2); };
  }, [ready, paused]);

  const h = t.hero, current = SHOTS[shot].id;
  return (
    <section className="hero" id="inicio" data-lang={t.lang}>
      <div className="hero__stage">
        <div className="hero__photos">
          {SHOTS.map((s, i) => (
            <div key={s.id} className={`hero__photo hero__photo--${s.id}`} data-on={i === shot}>
              {(i === 0 || ready) && <Photo name={`eye-${s.id}`} widths={[...s.widths]} ratio={[s.ratio[0], s.ratio[1]]} alt="" sizes="(max-width: 760px) 190vw, 110vw" eager={i === 0} />}
            </div>
          ))}
        </div>
        <div className="eye" ref={eye} aria-hidden="true">
          <i className="eye__lid eye__lid--up" /><i className="eye__lid eye__lid--down" />
          <img src={asset("/media/brand/eye.webp")} width={1840} height={1150} alt="" fetchPriority="high" />
          <i className="eye__pad eye__pad--t" /><i className="eye__pad eye__pad--b" /><i className="eye__pad eye__pad--l" /><i className="eye__pad eye__pad--r" />
        </div>
        <div className="hero__copy">
          <h1>
            <span className="rise"><span>{h.line1}</span></span>{" "}
            <span className="rise rise--2"><span>{h.line2[0]} <b>{h.line2[1]}</b></span></span>
          </h1>
          <div className="hero__side">
            <p>{h.lead}</p>
            <a className="btn btn--flame" href="#contacto"><span>{h.cta}</span><Arrow /></a>
          </div>
        </div>
        <a className="hero__star" href="#escucha"><span className="starburst" style={{ "--star": `url(${asset("/media/brand/star.webp")})` } as React.CSSProperties} />{AUDIO_READY && <PlayIcon state="play" />}<span className="hero__star-text">{AUDIO_READY ? h.listen : h.compare}</span></a>
        <div className="hero__foot">
          <p className="hero__place">{h.place}</p>
          <p className="hero__who"><span>{h.shots[current]}</span>
            {ready && <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? h.play : h.pause}><PlayIcon state={paused ? "play" : "pause"} /></button>}
          </p>
        </div>
      </div>
    </section>
  );
}
