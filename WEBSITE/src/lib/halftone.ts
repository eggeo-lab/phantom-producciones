/**
 * Semitono Phantom: la trama de puntos del logo convertida en lenguaje de datos.
 * Todo lo que se dibuja acá sale de audio o fotografía reales.
 */
export function fitCanvas(canvas: HTMLCanvasElement) {
  const { width, height } = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

/** Reduce una serie a n columnas conservando la media de cada tramo. */
export function resample(src: number[], n: number) {
  const out = new Float32Array(n), step = src.length / n;
  for (let i = 0; i < n; i++) {
    const from = i * step, to = Math.max(from + 1, (i + 1) * step);
    let sum = 0, k = 0;
    for (let j = Math.floor(from); j < Math.min(src.length, Math.ceil(to)); j++) { sum += src[j]; k++; }
    out[i] = k ? sum / k : 0;
  }
  return out;
}

/** Promedia las bandas de frecuencia de cada tramo: n columnas x BANDS valores 0..1. */
export function resampleBands(src: string[], n: number) {
  const k = src[0].length, out = new Float32Array(n * k), step = src.length / n;
  for (let i = 0; i < n; i++) {
    const from = Math.floor(i * step), to = Math.max(from + 1, Math.min(src.length, Math.ceil((i + 1) * step)));
    for (let j = from; j < to; j++) for (let b = 0; b < k; b++) out[i * k + b] += parseInt(src[j][b], 36) / 35 / (to - from);
  }
  return out;
}

const smooth = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };

export interface WaveOptions {
  /** amplitud por columna, 0..1 */
  amps: Float32Array;
  /** energía por banda de cada columna: graves al centro, agudos hacia los bordes */
  tone: Float32Array;
  bands: number;
  pitch: number;
  color: string;
  /** 0..1, porción ya reproducida: lo que suena se imprime con más tinta */
  played?: number;
  /** nivel en vivo 0..1 */
  level?: number;
  /** la trama se disuelve hacia la derecha */
  fadeEnd?: boolean;
}

export function drawWave(ctx: CanvasRenderingContext2D, w: number, h: number, o: WaveOptions) {
  const { amps, tone, bands, pitch, color, played = 1, level = 0, fadeEnd = false } = o;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = color;
  const n = amps.length, rowStep = pitch / 2, rows = Math.floor(h / 2 / rowStep), cy = h / 2, max = pitch * 0.6, head = played * n;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const near = level ? Math.exp(-((i - head) ** 2) / 50) * level : 0;
    const amp = Math.min(1, amps[i] * (1 + near * 0.6)), press = i < head ? 1 : 0.7;
    const tail = fadeEnd ? Math.min(1, (n - i) / (n * 0.22)) : 1;
    for (let r = -rows; r <= rows; r++) {
      const d = Math.abs(r) / rows, reach = smooth((amp - d) / 0.16 + 0.6);
      if (reach < 0.03) continue;
      const f = Math.min(bands - 1.001, (d / Math.max(amp, 0.05)) * (bands - 1)), b = Math.floor(f);
      const e = tone[i * bands + b] * (1 - (f - b)) + tone[i * bands + Math.min(bands - 1, b + 1)] * (f - b);
      const radius = max * reach * (0.2 + 0.8 * e ** 1.5) * press * tail;
      if (radius < 0.35) continue;
      const x = i * pitch + (r & 1 ? pitch : pitch / 2), y = cy + r * rowStep;
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, 6.2832);
    }
  }
  ctx.fill();
}

/** Lámina espectral: matriz de 0..35 (base 36) → puntos. */
export function drawPrint(ctx: CanvasRenderingContext2D, size: number, rows: string[], ink: string, wave = 0, t = 0) {
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = ink;
  const n = rows.length, pad = size * 0.07, cell = (size - pad * 2) / n;
  ctx.beginPath();
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const v = parseInt(rows[y][x], 36) / 35;
      const k = wave ? 1 + wave * 0.35 * Math.sin(x * 0.45 - t * 5 + y * 0.12) : 1;
      const r = Math.min(cell * 0.66, cell * 0.64 * Math.pow(v, 0.85) * k);
      if (r < 0.25) continue;
      const cx = pad + (x + 0.5) * cell, cy = pad + (y + 0.5) * cell;
      ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, 6.2832);
    }
  ctx.fill();
}

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
