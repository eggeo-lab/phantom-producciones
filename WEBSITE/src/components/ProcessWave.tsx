"use client";

import { useEffect, useRef } from "react";
import { AUDIO } from "@/data/audio";
import { drawWave, fitCanvas, resample, resampleBands } from "@/lib/halftone";

/** La misma canción pasando de maqueta a versión final, al ritmo del scroll. */
export function ProcessWave({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, section = canvas.closest("section")!;
    // Un tramo de 16 s, para que cada golpe sea legible
    const cut = <T,>(x: T[]) => x.slice(100, 228);
    const mix = (v: "a" | "b") => cut(AUDIO.entendeme[v].rms.map((r, i) => r * 0.5 + AUDIO.entendeme[v].peak[i] * 0.5));
    const a = mix("a"), b = mix("b"), ta = cut(AUDIO.entendeme.a.bands), tb = cut(AUDIO.entendeme.b.bands), bands = ta[0].length;
    let raf = 0, visible = false, drawn = "", fit: { n: number; A: Float32Array; B: Float32Array; TA: Float32Array; TB: Float32Array } | null = null;
    const frame = () => {
      raf = 0;
      const { ctx, width, height } = fitCanvas(canvas);
      const box = section.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.55 - box.top) / (box.height - window.innerHeight * 0.55)));
      const pitch = width < 520 ? 8 : 11, n = Math.ceil(width / pitch);
      const now = `${canvas.width}x${canvas.height}:${p.toFixed(4)}`;
      if (now === drawn) return;
      drawn = now;
      if (fit?.n !== n) fit = { n, A: resample(a, n), B: resample(b, n), TA: resampleBands(ta, n), TB: resampleBands(tb, n) };
      const { A, B, TA, TB } = fit, amps = new Float32Array(n), tone = new Float32Array(n * bands);
      for (let i = 0; i < n; i++) {
        const k = Math.min(1, Math.max(0, p * 1.5 - (i / n) * 0.5)); // avanza de izquierda a derecha
        amps[i] = A[i] * 0.42 * (1 - k) + Math.min(1, B[i] * 1.15) * k;
        for (let j = 0; j < bands; j++) tone[i * bands + j] = TA[i * bands + j] * (1 - k) + TB[i * bands + j] * k;
      }
      drawWave(ctx, width, height, { amps, tone, bands, pitch, color: getComputedStyle(canvas).color, played: p * 1.02, fadeEnd: width > 520 });
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); });
    io.observe(canvas);
    const ro = new ResizeObserver(kick); ro.observe(canvas);
    window.addEventListener("scroll", kick, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener("scroll", kick); };
  }, []);
  return <canvas ref={ref} role="img" aria-label={label} className="process__wave" />;
}
