"use client";

import { useEffect, useRef } from "react";
import { AUDIO } from "@/data/audio";
import type { TrackSlug } from "@/data/site";
import { drawPrint, fitCanvas, reducedMotion } from "@/lib/halftone";
import { engine, useAudio } from "@/lib/audio-engine";

/** Lámina de la canción: su espectro completo impreso en puntos. */
export function Print({ slug, ink, ground }: { slug: TrackSlug; ink: string; ground: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const audio = useAudio();
  const live = audio.slug === slug && audio.status === "playing";

  useEffect(() => {
    const canvas = ref.current!;
    const rows = AUDIO[slug].print, calm = reducedMotion();
    let raf = 0, visible = false, hover = false, amount = 0;
    const frame = (t: number) => {
      raf = 0;
      const { ctx, width } = fitCanvas(canvas);
      const goal = calm ? 0 : live ? 0.35 + engine.level : hover ? 0.55 : 0;
      amount += (goal - amount) * 0.12;
      if (amount < 0.004) amount = 0;
      drawPrint(ctx, width, rows, ink, amount, t / 1000);
      if (visible && (amount || goal)) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { rootMargin: "200px" });
    io.observe(canvas);
    const ro = new ResizeObserver(kick);
    ro.observe(canvas);
    const host = canvas.parentElement!;
    const on = () => { hover = true; kick(); }, off = () => { hover = false; };
    host.addEventListener("pointerenter", on); host.addEventListener("pointerleave", off);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); host.removeEventListener("pointerenter", on); host.removeEventListener("pointerleave", off); };
  }, [slug, ink, live]);

  return <canvas ref={ref} className="print" style={{ background: ground }} aria-hidden="true" />;
}
