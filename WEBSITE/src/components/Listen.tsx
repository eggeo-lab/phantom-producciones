"use client";

import { useEffect, useState } from "react";
import { TRACKS, type Version } from "@/data/site";
import type { Dictionary } from "@/i18n";
import { clock, engine, useAudio } from "@/lib/audio-engine";
import { asset, AUDIO_READY } from "@/lib/env";
import { Edge, PlayIcon } from "./ui";
import { Wave } from "./Wave";

function useClock(active: boolean) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const read = () => setNow(engine.time);
    read();
    const off = engine.subscribe(read);
    const id = active ? window.setInterval(read, 120) : 0;
    return () => { off(); clearInterval(id); };
  }, [active]);
  return now;
}

/** Comparador A/B. Dos versiones alineadas a la muestra y con volumen igualado. */
export function Listen({ t }: { t: Dictionary }) {
  const l = t.listen, s = useAudio();
  const playing = s.status === "playing", now = useClock(playing);
  const track = TRACKS.find((x) => x.slug === s.slug)!;
  const icon = s.status === "loading" ? "loading" : playing ? "pause" : "play";
  const label = s.status === "loading" ? l.loading : `${playing ? l.pause : l.play}: ${track.title}, ${l[s.version].name}`;

  return (
    <section id="escucha" className="listen" data-version={s.version}>
      <Edge id="e-listen" color="var(--ground)" />
      <div className="listen__flood" aria-hidden="true" />
      <div className="wrap listen__head">
        <h2 className="h2 listen__title"><span data-on={s.version === "a"}>{l.title[0]}</span> <span data-on={s.version === "b"}>{l.title[1]}</span></h2>
        <p className="lead">{l.lead}</p>
      </div>

      <div className="listen__stage">
        <div className="wrap listen__now">
          <p className="listen__song">{track.title}</p>
          <p className="listen__artist">{track.artist}</p>
        </div>
        <div className="listen__wave">
          <Wave slug={s.slug} version={s.version} playing={playing} className="wave" />
          <i className="listen__head-line" style={{ left: `${(now / engine.duration) * 100}%` }} aria-hidden="true" />
          <input type="range" className="listen__seek" min={0} max={engine.duration} step={0.1} value={now} onChange={(e) => engine.seek(+e.target.value)} aria-label={l.seek} aria-valuetext={`${clock(now)} ${l.of} ${clock(engine.duration)}`} />
        </div>
        <div className="wrap listen__controls">
          <button type="button" className="playstar" onClick={() => engine.toggle()} aria-label={label} data-state={s.status} disabled={!AUDIO_READY}>
            <span className="starburst" style={{ "--star": `url(${asset("/media/brand/star.webp")})` } as React.CSSProperties} /><PlayIcon state={icon} />
          </button>
          <div className="ab" role="group" aria-label={l.group}>
            {(["a", "b"] as Version[]).map((v) => (
              <button key={v} type="button" aria-pressed={s.version === v} onClick={() => engine.setVersion(v)}>
                <b aria-hidden="true">{l[v].key}</b><span>{l[v].name}</span>
              </button>
            ))}
          </div>
          <p className="listen__time"><span className="tnum">{clock(now)}</span> / <span className="tnum">{clock(engine.duration)}</span></p>
          <label className="vol"><span>{l.volume}</span><input type="range" min={0} max={1} step={0.02} value={s.volume} onChange={(e) => engine.setVolume(+e.target.value)} aria-valuetext={`${Math.round(s.volume * 100)} %`} style={{ "--fill": `${s.volume * 100}%` } as React.CSSProperties} /></label>
        </div>
        <p className="wrap listen__status" role="status">{s.status === "error" ? l.error : l[s.version].text}{!AUDIO_READY && <b> {l.soon}</b>}</p>
      </div>

      <div className="wrap listen__foot">
        <div className="cases" role="group" aria-label={l.tracks}>
          {TRACKS.map((x) => (
            <button key={x.slug} type="button" aria-pressed={x.slug === s.slug} onClick={() => engine.select(x.slug)}><span>{x.title}</span><small>{x.artist}</small></button>
          ))}
        </div>
        <p className="listen__fair">{l.fair}</p>
      </div>
    </section>
  );
}

/** Reproductor compacto: aparece cuando algo suena y el comparador no está a la vista. */
export function Mini({ t }: { t: Dictionary }) {
  const l = t.listen, s = useAudio();
  const [away, setAway] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { rootMargin: "-20% 0px" });
    io.observe(document.querySelector(".listen__stage")!);
    return () => io.disconnect();
  }, []);
  const track = TRACKS.find((x) => x.slug === s.slug)!;
  const on = s.started && away && s.status !== "idle";
  return (
    <aside className="mini" data-on={on} inert={!on} aria-label={l.mini}>
      <button type="button" className="mini__play" onClick={() => engine.toggle()} aria-label={s.status === "playing" ? l.pause : l.play}><PlayIcon state={s.status === "loading" ? "loading" : s.status === "playing" ? "pause" : "play"} /></button>
      <a href="#escucha" aria-label={`${l.goto}: ${track.title}`}><b>{track.title}</b><small>{track.artist}</small></a>
      <div className="mini__ab" role="group" aria-label={l.group}>
        {(["a", "b"] as Version[]).map((v) => <button key={v} type="button" aria-pressed={s.version === v} onClick={() => engine.setVersion(v)} aria-label={l[v].name}>{l[v].key}</button>)}
      </div>
    </aside>
  );
}
