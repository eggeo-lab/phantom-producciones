import raw from "./audio.json";
import type { TrackSlug, Version } from "./site";

export interface WaveData {
  rms: number[];
  peak: number[];
  /** energía por banda (base 36), graves primero */
  bands: string[];
}
export type TrackAudio = { duration: number; print: string[] } & Record<Version, WaveData>;

/** Formas de onda y espectros medidos sobre los audios reales (scripts/build-audio.py). */
export const AUDIO = raw as Record<TrackSlug, TrackAudio>;
