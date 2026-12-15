"use client";

import { useEffect, useRef } from "react";
import { AUDIO } from "@/data/audio";
import type { TrackSlug, Version } from "@/data/site";
import { engine } from "@/lib/audio-engine";
import { drawWave, fitCanvas, reducedMotion, resample, resampleBands } from "@/lib/halftone";

/** Forma de onda real, en semitono. Interpola entre maqueta y producción al alternar A/B. */
export function Wave({ slug, version, playing, className }: { slug: TrackSlug; version: Version; playing: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const shape = useRef<{ amps: Float32Array; tone: Float32Array } | null>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let raf = 0, visible = true;
    const calm = reducedMotion();
    const data = AUDIO[slug][version];
    const mix = data.rms.map((v, i) => Math.min(1, v * 0.75 + data.peak[i] * 0.75)), bands = data.bands[0].length;
    let target: { amps: Float32Array; tone: Float32Array } | null = null;

    const frame = () => {
      raf = 0;
      const { ctx, width, height } = fitCanvas(canvas);
      const pitch = width < 700 ? 7 : width < 1200 ? 9 : 11;
      const n = Math.ceil(width / pitch);
      if (target?.amps.length !== n) target = { amps: resample(mix, n), tone: resampleBands(data.bands, n) };
      if (shape.current?.amps.length !== n) shape.current = { amps: new Float32Array(n), tone: new Float32Array(n * bands) };
      const now = shape.current;
      let moving = false;
      for (const k of ["amps", "tone"] as const)
        for (let i = 0; i < now[k].length; i++) {
          const d = target[k][i] - now[k][i];
          if (calm || Math.abs(d) < 0.003) now[k][i] = target[k][i];
          else { now[k][i] += d * 0.13; moving = true; }
        }
      const state = engine.state, mine = state.slug === slug;
      drawWave(ctx, width, height, {
        ...now, bands, pitch, color: getComputedStyle(canvas).color,
        played: mine ? engine.time / engine.duration : 0,
        level: calm || !mine ? 0 : engine.level,
      });
      if (visible && (moving || playing)) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
    io.observe(canvas);
    const ro = new ResizeObserver(kick);
    ro.observe(canvas);
    const off = engine.subscribe(kick);
    // El color del texto cambia con una transición: redibujamos hasta que termina.
    const tint = window.setInterval(kick, 60), stop = window.setTimeout(() => clearInterval(tint), 700);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); off(); clearInterval(tint); clearTimeout(stop); };
  }, [slug, version, playing]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
