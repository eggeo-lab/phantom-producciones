"use client";

import { useSyncExternalStore } from "react";
import { AUDIO } from "@/data/audio";
import { TRACKS, type TrackSlug, type Version } from "@/data/site";
import { asset } from "./env";

export interface AudioState {
  slug: TrackSlug;
  version: Version;
  status: "idle" | "loading" | "playing" | "paused" | "error";
  volume: number;
  /** true después de la primera reproducción: habilita el mini reproductor */
  started: boolean;
}

type Buffers = Partial<Record<Version, AudioBuffer>>;

/**
 * Motor único de audio. Reproduce las dos versiones a la vez, alineadas a la muestra, y alterna
 * entre ellas con un fundido de ganancia: el cambio A/B nunca pierde la posición.
 * Al existir una sola instancia, dos reproductores no pueden sonar al mismo tiempo.
 */
class AudioEngine {
  private ctx?: AudioContext;
  private master?: GainNode;
  private analyser?: AnalyserNode;
  private bins?: Uint8Array<ArrayBuffer>;
  private buffers = new Map<TrackSlug, Buffers>();
  private pending = new Map<string, Promise<void>>();
  private nodes: Partial<Record<Version, { src: AudioBufferSourceNode; gain: GainNode }>> = {};
  private startedAt = 0;
  private offset = 0;
  private token = 0;
  private listeners = new Set<() => void>();
  state: AudioState = { slug: TRACKS[0].slug, version: "a", status: "idle", volume: 0.9, started: false };

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  snapshot = () => this.state;

  private set(patch: Partial<AudioState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn());
  }

  get duration() { return AUDIO[this.state.slug].duration; }

  get time() {
    if (this.state.status !== "playing" || !this.ctx) return this.offset;
    return Math.min(this.duration, this.offset + Math.max(0, this.ctx.currentTime - this.startedAt));
  }

  /** Nivel instantáneo 0..1 de lo que suena. */
  get level() {
    if (this.state.status !== "playing" || !this.analyser || !this.bins) return 0;
    this.analyser.getByteTimeDomainData(this.bins);
    let sum = 0;
    for (const v of this.bins) sum += ((v - 128) / 128) ** 2;
    return Math.min(1, Math.sqrt(sum / this.bins.length) * 3.2);
  }

  private boot() {
    if (this.ctx) return this.ctx;
    // iOS silencia Web Audio con el interruptor físico salvo que la sesión sea de reproducción.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";
    const ctx = new AudioContext({ latencyHint: "playback" });
    this.master = ctx.createGain();
    this.master.gain.value = this.curve(this.state.volume);
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.bins = new Uint8Array(this.analyser.fftSize);
    this.master.connect(this.analyser).connect(ctx.destination);
    ctx.onstatechange = () => { if (ctx.state !== "running" && this.state.status === "playing") this.pause(); };
    return (this.ctx = ctx);
  }

  private curve = (v: number) => v * v;

  private load(slug: TrackSlug, version: Version) {
    const key = `${slug}-${version}`;
    const known = this.pending.get(key);
    if (known) return known;
    const job = (async () => {
      const res = await fetch(asset(`/media/audio/${key}.mp3`));
      if (!res.ok) throw new Error(`audio ${res.status}`);
      const buffer = await this.boot().decodeAudioData(await res.arrayBuffer());
      this.buffers.set(slug, { ...this.buffers.get(slug), [version]: buffer });
    })();
    this.pending.set(key, job);
    job.catch(() => this.pending.delete(key));
    return job;
  }

  private stopNodes() {
    for (const n of Object.values(this.nodes)) { n.src.onended = null; try { n.src.stop(); } catch {} n.src.disconnect(); n.gain.disconnect(); }
    this.nodes = {};
  }

  private startNode(version: Version, when: number, at: number, gain: number) {
    const buffer = this.buffers.get(this.state.slug)?.[version];
    if (!buffer || !this.ctx || !this.master || this.nodes[version] || at >= buffer.duration) return;
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = buffer;
    g.gain.value = gain;
    src.connect(g).connect(this.master);
    src.start(when, at);
    src.onended = () => { if (this.state.status === "playing" && version === this.state.version) this.finish(); };
    this.nodes[version] = { src, gain: g };
  }

  private finish() { this.stopNodes(); this.offset = 0; this.set({ status: "paused" }); }

  async play(slug: TrackSlug = this.state.slug, version: Version = this.state.version) {
    const token = ++this.token;
    if (slug !== this.state.slug || this.offset >= this.duration - 0.1) this.offset = 0;
    this.stopNodes();
    const ready = Boolean(this.buffers.get(slug)?.[version]) && this.state.status === "playing";
    this.startedAt = this.ctx?.currentTime ?? 0;
    this.set({ slug, version, status: ready ? "playing" : "loading" });
    try {
      const ctx = this.boot();
      const resumed = ctx.resume();
      await this.load(slug, version);
      await resumed;
      if (token !== this.token) return;
      const at = Math.min(this.offset, this.duration - 0.05), when = ctx.currentTime + 0.03;
      this.startedAt = when;
      this.startNode(this.state.version, when, at, 1);
      const other: Version = this.state.version === "a" ? "b" : "a";
      if (this.buffers.get(slug)?.[other]) this.startNode(other, when, at, 0);
      this.set({ status: "playing", started: true });
      // La otra versión se suma en silencio, en el mismo instante musical.
      this.load(slug, other).then(() => { if (token === this.token && this.state.status === "playing") this.join(other); }).catch(() => {});
    } catch {
      if (token === this.token) this.set({ status: "error" });
    }
  }

  private join(version: Version) {
    if (!this.ctx || this.nodes[version]) return;
    const when = this.ctx.currentTime + 0.05;
    this.startNode(version, when, this.offset + (when - this.startedAt), version === this.state.version ? 1 : 0);
  }

  pause() {
    this.token++;
    const t = this.time;
    this.stopNodes();
    this.offset = t >= this.duration ? 0 : t;
    this.set({ status: "paused" });
  }

  toggle(slug: TrackSlug = this.state.slug, version?: Version) {
    const same = slug === this.state.slug && (!version || version === this.state.version);
    if (same && (this.state.status === "playing" || this.state.status === "loading")) this.pause();
    else void this.play(slug, version ?? this.state.version);
  }

  /** Cambia A/B sin mover la posición. */
  setVersion(version: Version) {
    if (version === this.state.version) return;
    const { status } = this.state;
    if (status === "playing" && this.ctx && this.nodes[version]) {
      const t = this.ctx.currentTime;
      for (const [k, n] of Object.entries(this.nodes)) { n.gain.gain.cancelScheduledValues(t); n.gain.gain.setTargetAtTime(k === version ? 1 : 0, t, 0.012); }
      this.set({ version });
    } else if (status === "playing" || status === "loading") {
      this.offset = this.time;
      void this.play(this.state.slug, version);
    } else this.set({ version });
  }

  select(slug: TrackSlug) {
    if (slug === this.state.slug) return;
    const keep = this.state.status === "playing" || this.state.status === "loading";
    this.token++;
    this.stopNodes();
    this.offset = 0;
    if (keep) void this.play(slug); else this.set({ slug, status: this.state.status === "error" ? "idle" : this.state.status });
  }

  seek(t: number) {
    const next = Math.min(this.duration, Math.max(0, t));
    const playing = this.state.status === "playing";
    if (playing && next >= this.duration - 0.1) { this.finish(); return; }
    this.offset = next;
    if (playing) void this.play(); else this.set({});
  }

  setVolume(volume: number) {
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.curve(volume), this.ctx.currentTime, 0.01);
    this.set({ volume });
  }
}

export const engine = new AudioEngine();

export const useAudio = () => useSyncExternalStore(engine.subscribe, engine.snapshot, engine.snapshot);

export const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
