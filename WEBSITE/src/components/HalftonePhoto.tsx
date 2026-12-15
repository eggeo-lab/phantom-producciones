"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/env";
import { fitCanvas, reducedMotion } from "@/lib/halftone";

/**
 * Fotografía impresa en puntos. Parte de un mapa de luminancia de pocos KB y dibuja vectores nítidos
 * a cualquier tamaño. Al entrar en pantalla la imagen emerge; el puntero actúa como una luz.
 */
export function HalftonePhoto({ src, alt, ratio, className }: { src: string; alt: string; ratio: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const calm = reducedMotion();
    let raf = 0, visible = false, reveal = calm ? 1 : 0, last = 0, lum: Float32Array | null = null, iw = 0, ih = 0;
    const light = { x: -1, y: -1, on: 0, goal: 0 };
    const img = new Image();
    img.onload = () => {
      iw = img.naturalWidth; ih = img.naturalHeight;
      const c = document.createElement("canvas"); c.width = iw; c.height = ih;
      const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, iw, ih).data;
      lum = new Float32Array(iw * ih);
      for (let i = 0; i < lum.length; i++) lum[i] = d[i * 4] / 255;
      kick();
    };
    const frame = (t: number) => {
      raf = 0;
      if (!lum) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
      if (visible && reveal < 1) reveal = Math.min(1, reveal + dt / 1.5);
      light.on += (light.goal - light.on) * 0.1;
      const { ctx, width, height } = fitCanvas(canvas);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getComputedStyle(canvas).color;
      const pitch = width < 420 ? 7 : width < 760 ? 9 : 10.5, step = pitch / 2, R = width * 0.28;
      ctx.beginPath();
      let row = 0;
      for (let y = step / 2; y < height; y += step, row++)
        for (let x = row & 1 ? pitch : pitch / 2; x < width; x += pitch) {
          const v = lum[Math.min(ih - 1, Math.floor((y / height) * ih)) * iw + Math.min(iw - 1, Math.floor((x / width) * iw))];
          const edge = Math.min(1, x / (width * 0.16), y / (height * 0.12));
          // la imagen emerge desde el sujeto (zonas claras) hacia las sombras
          const k = reveal >= 1 ? 1 : Math.min(1, Math.max(0, reveal * 2.1 - (1 - v) - (y / height) * 0.15));
          let r = pitch * 0.6 * Math.pow(v, 0.95) * edge * k;
          if (light.on > 0.01) { const d = Math.hypot(x - light.x, y - light.y) / R; if (d < 1) r *= 1 + light.on * 0.45 * (1 - d) ** 2; }
          if (r < 0.35) continue;
          ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832);
        }
      ctx.fill();
      if (visible && (reveal < 1 || Math.abs(light.goal - light.on) > 0.01)) raf = requestAnimationFrame(frame); else last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { if (!img.src) img.src = asset(src); kick(); } }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(canvas);
    const ro = new ResizeObserver(kick); ro.observe(canvas);
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = canvas.getBoundingClientRect(); light.x = e.clientX - b.left; light.y = e.clientY - b.top; light.goal = 1; kick(); };
    const leave = () => { light.goal = 0; kick(); };
    if (!calm) { canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerleave", leave); }
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerleave", leave); };
  }, [src]);

  return <canvas ref={ref} role="img" aria-label={alt} className={className} style={{ aspectRatio: ratio }} />;
}
