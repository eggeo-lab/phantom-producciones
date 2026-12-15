#!/usr/bin/env python3
"""
PHANTOM · audio pipeline

Lee los WAV originales de ASSETS (nunca los modifica) y genera:
  - public/media/audio/<slug>-<a|b>.mp3   extractos de 40 s, alineados y con volumen igualado
  - src/data/audio.json                   formas de onda reales + lámina espectral de cada canción

Alineación: los desfases se midieron por correlación cruzada de la señal (ver DOCUMENTATION/ASSET_INVENTORY.md).
Volumen: cada par se lleva al MISMO loudness integrado (LUFS, ITU-R BS.1770) usando solo ganancia, sin limitador,
para que la comparación sea justa.

Uso:  python3 -m venv .venv && .venv/bin/pip install -r scripts/requirements.txt
      .venv/bin/python scripts/build-audio.py
"""
import json, subprocess, tempfile, warnings
from pathlib import Path
import numpy as np, soundfile as sf, pyloudnorm as pyln, librosa, imageio_ffmpeg

warnings.filterwarnings("ignore")
WEB = Path(__file__).resolve().parents[1]
SRC = WEB.parent / "ASSETS/Audios/Antes y Despues"
OUT = WEB / "public/media/audio"
DATA = WEB / "src/data/audio.json"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

LENGTH = 40.0        # segundos publicados por canción
TARGET_LUFS = -17.0  # si un par no llega sin saturar, baja el par completo
CEILING_DB = -1.0    # pico máximo admitido
COLS = 320           # columnas de la forma de onda
PRINT = 40           # resolución de la lámina (PRINT x PRINT)
BANDS = 12           # bandas de frecuencia por columna (graves al centro, agudos al borde)

# offset = posición en la maqueta menos posición en la versión final (segundos)
TRACKS = [
    dict(slug="si-me-das-a-elegir", a="Si me das a elegir - Joaquin Mineti - Antes.wav", b="Si me das a elegir - Joaquin Mineti - Despues.wav", start=98.0, offset=0.0),
    dict(slug="esperandote", a="Esperandote - Joaquin Mineti - Antes.wav", b="Esperandote - Joaquin Mineti - Despues.wav", start=68.3, offset=0.0),
    dict(slug="en-la-ciudad", a="En La Ciudad - Lavanda Ambar - Antes.wav", b="En la ciudad - Lavanda Ambar - Despues.wav", start=112.0, offset=0.4499),
    dict(slug="entendeme", a="Entendeme - Lavanda Ambar - Antes.wav", b="Entendeme - Lavanda Ambar - Despues.wav", start=110.0, offset=0.0152),
]

def db(x): return 20 * np.log10(max(float(x), 1e-9))

def cut(x, sr, start):
    i = int(round(start * sr)); return x[i:i + int(LENGTH * sr)].copy()

def fades(x, sr, fin=0.03, fout=1.2):
    n, m = int(fin * sr), int(fout * sr)
    x[:n] *= np.linspace(0, 1, n)[:, None]; x[-m:] *= np.cos(np.linspace(0, np.pi / 2, m))[:, None]
    return x

def wave(x):
    """RMS y pico reales por columna, 0..1"""
    mono = np.abs(x).max(axis=1); e = np.array_split(mono, COLS)
    return [np.sqrt((c ** 2).mean()) for c in e], [np.percentile(c, 99.5) for c in e]

def bands(x, sr):
    """Energía por banda en dB, sin normalizar: COLS x BANDS"""
    m = librosa.feature.melspectrogram(y=x.mean(axis=1).astype(np.float32), sr=sr, n_fft=4096, hop_length=480, n_mels=BANDS * 3, fmin=35, fmax=15000)
    m = m.reshape(BANDS, 3, -1).mean(axis=1)
    return np.stack([librosa.power_to_db(c.mean(axis=1), ref=1.0) for c in np.array_split(m, COLS, axis=1)])

def encode(m, lo, hi):
    q = np.clip((m - lo) / (hi - lo), 0, 1)
    return ["".join(np.base_repr(int(round(v * 35)), 36).lower() for v in row) for row in q]

def sheet(path):
    """Espectro mel de la canción completa -> matriz PRINT x PRINT de 0..35"""
    y, sr = librosa.load(path, sr=22050)
    y, _ = librosa.effects.trim(y, top_db=45)
    m = librosa.power_to_db(librosa.feature.melspectrogram(y=y, sr=sr, n_mels=PRINT, fmin=40, fmax=10000, hop_length=1024))
    m = np.stack([c.mean(axis=1) for c in np.array_split(m, PRINT, axis=1)], axis=1)
    m = m - np.median(m, axis=1, keepdims=True) * 0.55
    lo, hi = np.percentile(m, 4), np.percentile(m, 99)
    q = np.clip((m - lo) / (hi - lo), 0, 1)[::-1]
    return ["".join(np.base_repr(int(round(v * 35)), 36).lower() for v in row) for row in q]

def main():
    OUT.mkdir(parents=True, exist_ok=True); result = {}
    for t in TRACKS:
        pair = {}; spec = {}
        for k in "ab":
            x, sr = sf.read(SRC / t[k]); pair[k] = cut(x, sr, t["start"] + (t["offset"] if k == "a" else 0))
        meter = pyln.Meter(sr)
        lufs = {k: meter.integrated_loudness(pair[k]) for k in "ab"}
        peak = {k: db(np.abs(pair[k]).max()) for k in "ab"}
        target = min(TARGET_LUFS, *[lufs[k] + (CEILING_DB - peak[k]) for k in "ab"])
        waves = {}; gains = {}
        for k in "ab":
            gains[k] = target - lufs[k]
            y = fades(pair[k] * 10 ** (gains[k] / 20), sr); waves[k] = wave(y); spec[k] = bands(y, sr)
            with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
                sf.write(tmp.name, y, sr, subtype="PCM_24")
                subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", tmp.name, "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "192k", str(OUT / f"{t['slug']}-{k}.mp3")], check=True)
        # Misma referencia por banda para las dos versiones: lo que se ve distinto, suena distinto.
        both = np.concatenate([spec["a"], spec["b"]]); lo, hi = np.percentile(both, 12, axis=0) - 4, np.percentile(both, 99, axis=0)
        top = max(max(waves[k][1]) for k in "ab")   # misma escala para A y B: la diferencia que se ve es real
        result[t["slug"]] = dict(
            duration=LENGTH,
            a=dict(rms=[round(v / top, 3) for v in waves["a"][0]], peak=[round(v / top, 3) for v in waves["a"][1]], bands=encode(spec["a"], lo, hi)),
            b=dict(rms=[round(v / top, 3) for v in waves["b"][0]], peak=[round(v / top, 3) for v in waves["b"][1]], bands=encode(spec["b"], lo, hi)),
            print=sheet(SRC / t["b"]))
        print(f"{t['slug']:<20} A {lufs['a']:.1f} LUFS ({gains['a']:+.1f} dB)  B {lufs['b']:.1f} LUFS ({gains['b']:+.1f} dB)  -> {target:.1f} LUFS")
    DATA.parent.mkdir(parents=True, exist_ok=True); DATA.write_text(json.dumps(result, separators=(",", ":")))

if __name__ == "__main__":
    main()
