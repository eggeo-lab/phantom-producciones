import type { ReactNode } from "react";
import { asset } from "@/lib/env";

/** Transición de trama entre dos campos de color: los puntos crecen hasta volverse plano. */
export function Edge({ color, id }: { color: string; id: string }) {
  const p = 14, rows = 13;
  return (
    <svg className="edge" aria-hidden="true" width="100%" height={rows * (p / 2)} style={{ color }}>
      <defs>
        <pattern id={id} width={p} height={rows * (p / 2)} patternUnits="userSpaceOnUse" fill="currentColor">
          {Array.from({ length: rows }, (_, i) => {
            const r = (0.5 + (i / (rows - 1)) ** 1.15 * 7.3).toFixed(2), y = (i + 0.5) * (p / 2);
            return i % 2 ? <circle key={i} cx={p / 2} cy={y} r={r} /> : <g key={i}><circle cx={0} cy={y} r={r} /><circle cx={p} cy={y} r={r} /></g>;
          })}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Fotografía responsive con AVIF y respaldo WebP. */
export function Photo({ name, widths, ratio, alt, sizes, className, eager }: { name: string; widths: number[]; ratio: [number, number]; alt: string; sizes: string; className?: string; eager?: boolean }) {
  const set = (ext: string) => widths.map((w) => `${asset(`/media/photo/${name}-${w}.${ext}`)} ${w}w`).join(", ");
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img src={asset(`/media/photo/${name}-${widths[0]}.webp`)} srcSet={set("webp")} sizes={sizes} width={ratio[0]} height={ratio[1]} alt={alt} className={className} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
    </picture>
  );
}

/** Logo original, sin alteraciones, siempre sobre papel. */
export function Logo({ size, alt = "", eager }: { size: 200 | 400 | 1200; alt?: string; eager?: boolean }) {
  return <img className="logo" src={asset(`/media/brand/logo-${size}.webp`)} width={size} height={Math.round(size * (3963 / 3863))} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />;
}

export const Arrow = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" className="arrow"><path d="M3 12h17M13 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" /></svg>
);
export const ArrowOut = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" className="arrow arrow--out"><path d="M6 18 18 6M8 6h10v10" fill="none" stroke="currentColor" strokeWidth="2.4" /></svg>
);

export function Out({ href, children, label, className = "link" }: { href: string; children: ReactNode; label: string; className?: string }) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}<ArrowOut /><span className="sr-only"> ({label})</span></a>;
}

/** Silueta de la estrella del logo, para tamaños chicos. */
export const STAR_POINTS = "48.5,0 59.9,43.7 67.7,19.5 65.6,42.9 95.8,16.9 74.9,51.6 100,62.9 72.1,60.2 93.8,85.4 64.3,68.9 55.1,89.8 55.7,70.1 29.7,80.4 37.7,63.8 0,49.2 38.9,54.9 25.1,22.5 45.5,46.8";
export const StarMark = ({ className }: { className?: string }) => <svg viewBox="0 0 100 90" className={className} aria-hidden="true"><polygon points={STAR_POINTS} fill="currentColor" /></svg>;

export const PlayIcon = ({ state }: { state: "play" | "pause" | "loading" }) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" className={state === "loading" ? "spin" : undefined}>
    {state === "play" && <path d="M7 4v16l13-8z" fill="currentColor" />}
    {state === "pause" && <path d="M6 4h4.4v16H6zM13.6 4H18v16h-4.4z" fill="currentColor" />}
    {state === "loading" && <path d="M12 3a9 9 0 1 1-9 9" fill="none" stroke="currentColor" strokeWidth="3" />}
  </svg>
);
