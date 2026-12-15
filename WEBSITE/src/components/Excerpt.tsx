"use client";

import type { TrackSlug } from "@/data/site";
import { engine, useAudio } from "@/lib/audio-engine";
import { AUDIO_READY } from "@/lib/env";
import { PlayIcon } from "./ui";

/** Reproduce el fragmento de la versión final desde el portfolio, con el mismo motor de audio. */
export function Excerpt({ slug, title, play, stop, loading }: { slug: TrackSlug; title: string; play: string; stop: string; loading: string }) {
  const s = useAudio();
  const mine = s.slug === slug && s.version === "b", on = mine && s.status === "playing", busy = mine && s.status === "loading";
  if (!AUDIO_READY) return null;
  return (
    <button type="button" className="work__play" data-on={on} onClick={() => engine.toggle(slug, "b")} aria-label={`${busy ? loading : on ? stop : play}: ${title}`}>
      <PlayIcon state={busy ? "loading" : on ? "pause" : "play"} />
    </button>
  );
}
