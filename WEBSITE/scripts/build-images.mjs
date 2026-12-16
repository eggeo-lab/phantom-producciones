/**
 * PHANTOM · image pipeline
 *
 * Lee BRAND y ASSETS (solo lectura) y genera derivados web en public/media.
 *   node scripts/build-images.mjs
 */
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(WEB, "..");
const LOGO = path.join(ROOT, "BRAND/phantom -02.png");
const PHOTO = (f) => path.join(ROOT, "ASSETS/Fotos/Miembros", f);
const OUT = path.join(WEB, "public/media");
const APP = path.join(WEB, "src/app");
sharp.cache(false);

/** Tintas extraídas de BRAND. Cada rampa va de sombra a luz. */
const RAMPS = {
  blue: [[0, "#12365e"], [0.2, "#1c4878"], [0.42, "#3577ab"], [0.62, "#5f9fca"], [1, "#b4d0e4"]], // duotono: azul de marca sobre papel
  red: [[0, "#070303"], [0.32, "#4a0f0b"], [0.6, "#ac281c"], [0.84, "#fe4101"], [1, "#f4f3ef"]],
  night: [[0, "#040608"], [0.3, "#0d2440"], [0.55, "#275a93"], [0.8, "#3f88bb"], [1, "#f4f3ef"]],
  sky: [[0, "#05080a"], [0.4, "#1d4c74"], [0.7, "#3f88bb"], [1, "#f4f3ef"]],
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function lut(stops) {
  const t = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    let k = 0;
    while (k < stops.length - 2 && v > stops[k + 1][0]) k++;
    const [p0, c0] = stops[k], [p1, c1] = stops[k + 1];
    const f = Math.min(1, Math.max(0, (v - p0) / (p1 - p0)));
    const a = rgb(c0), b = rgb(c1);
    for (let c = 0; c < 3; c++) t[i * 3 + c] = Math.round(a[c] + (b[c] - a[c]) * f);
  }
  return t;
}

/** Fotografía → escala de grises con niveles → rampa de tinta, conservando `keep` del color original. */
async function ink({ src, crop, width, ramp, gamma = 1, black = 0, white = 255, keep = 0 }) {
  let s = sharp(PHOTO(src)).rotate();
  if (crop) s = s.extract(crop);
  const base = await s.resize({ width, withoutEnlargement: true }).toColourspace("srgb").removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info } = base, L = lut(RAMPS[ramp]), out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 3) {
    const y = 0.35 * data[i] + 0.5 * data[i + 1] + 0.15 * data[i + 2];
    const v = Math.round(255 * Math.pow(Math.min(1, Math.max(0, (y - black) / (white - black))), gamma));
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(L[v * 3 + c] * (1 - keep) + data[i + c] * keep);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } });
}

/** `big`: calidad de los anchos de 2000 px o más, donde el grano de la foto pesa y casi no se ve. */
async function emit(img, name, widths, q = 52, big = q) {
  const buf = await img.png().toBuffer();
  const meta = await sharp(buf).metadata();
  for (const w of widths) {
    if (w > meta.width * 1.02) continue;
    const r = sharp(buf).resize({ width: w }), k = w >= 2000 ? big : q;
    await r.clone().avif({ quality: k, effort: 6 }).toFile(path.join(OUT, `photo/${name}-${w}.avif`));
    await r.clone().webp({ quality: k + 22 }).toFile(path.join(OUT, `photo/${name}-${w}.webp`));
  }
  return { w: meta.width, h: meta.height };
}

async function brand() {
  const box = { left: 287, top: 193, width: 3863, height: 3963 }; // caja del logo, sin alterar proporciones
  const logo = await sharp(LOGO).extract(box).png().toBuffer();
  for (const w of [200, 400, 1200]) await sharp(logo).resize({ width: w }).webp({ lossless: true, effort: 6 }).toFile(path.join(OUT, `brand/logo-${w}.webp`));

  // El ojo de la máscara como ventana: todo lo que es tinta queda negro, el hueco queda transparente.
  const e = { left: 1130, top: 1120, width: 1840, height: 1150 };
  const { data } = await sharp(LOGO).extract(e).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = e.width * e.height, hole = Buffer.alloc(n), alpha = Buffer.alloc(n);
  for (let i = 0; i < n; i++) { alpha[i] = data[i * 4 + 3]; hole[i] = 255 - alpha[i]; }
  // Zona donde la trama respira alrededor del hueco; más allá, negro pleno para poder ampliar sin costuras.
  const core = await sharp(hole, { raw: { width: e.width, height: e.height, channels: 1 } }).blur(26).threshold(190).toColourspace("b-w").raw().toBuffer();
  const halo = await sharp(core, { raw: { width: e.width, height: e.height, channels: 1 } }).blur(58).toColourspace("b-w").raw().toBuffer();
  const rgba = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) rgba[i * 4 + 3] = halo[i] > 10 ? alpha[i] : 255;
  await sharp(rgba, { raw: { width: e.width, height: e.height, channels: 4 } }).webp({ lossless: true, effort: 6 }).toFile(path.join(OUT, "brand/eye.webp"));

  // Estrella del logo, con su trama original.
  const st = { left: 1990, top: 1610, width: 1990, height: 1810 };
  const s = await sharp(LOGO).extract(st).ensureAlpha().raw().toBuffer();
  for (let i = 0; i < s.length; i += 4) { const red = s[i] > 80 && s[i] > s[i + 1] * 1.8; if (!red) s[i + 3] = 0; s[i] = 193; s[i + 1] = 39; s[i + 2] = 45; }
  await sharp(s, { raw: { width: st.width, height: st.height, channels: 4 } }).resize({ width: 560 }).webp({ quality: 40, alphaQuality: 55, effort: 6 }).toFile(path.join(OUT, "brand/star.webp"));

  // Iconos: isotipo (máscara + estrella) del logo sobre papel.
  const iso = await sharp(LOGO).extract({ left: 287, top: 193, width: 3863, height: 3060 }).png().toBuffer();
  const icon = async (size, pad) => sharp({ create: { width: size, height: size, channels: 4, background: "#f4f3ef" } })
    .composite([{ input: await sharp(iso).resize({ width: size - pad * 2, height: size - pad * 2, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(), left: pad, top: pad }]).png({ palette: true, colours: 64, effort: 10 });
  await (await icon(256, 22)).toFile(path.join(APP, "icon.png"));
  await (await icon(180, 18)).toFile(path.join(APP, "apple-icon.png"));
}

async function photos() {
  // Planos que se ven por el ojo de la máscara
  await emit(await ink({ src: "Santiago 1.jpg", width: 2000, ramp: "blue", black: 14, white: 205, gamma: 0.95 }), "eye-santiago", [960, 1400, 2000], 52, 44);
  await emit(await ink({ src: "Colo 3.jpeg", width: 2000, ramp: "blue", black: 10, white: 215, gamma: 0.85 }), "eye-colo", [960, 1400, 2000]);
  await emit(await ink({ src: "Joaquin 4_.jpeg", width: 960, ramp: "blue", black: 10, white: 225, gamma: 0.9 }), "eye-joaquin", [960]);
  // Retratos
  await emit(await ink({ src: "Joaquin 4_.jpeg", width: 960, ramp: "night", keep: 0.6, black: 8, white: 235 }), "joaquin", [480, 960], 58);
  await emit(await ink({ src: "Colo 3.jpeg", width: 2000, ramp: "red", keep: 0.35, black: 10, white: 225, gamma: 0.95 }), "colo", [640, 1200, 2000], 54);
  await emit(await ink({ src: "Santiago 1.jpg", width: 1600, ramp: "red", keep: 0.16, black: 12, white: 215, gamma: 0.82 }), "santiago", [640, 1200], 56);
}

async function halftoneMaps() {
  // Mapas de luminancia mínimos: el canvas los convierte en puntos de tinta nítidos a cualquier tamaño.
  const maps = { "ht-joaquin": ["Joaquin 1.jpeg", { left: 180, top: 90, width: 660, height: 880 }, 150] };
  for (const [name, [src, crop, w]] of Object.entries(maps))
    await sharp(PHOTO(src)).rotate().extract(crop).resize({ width: w }).greyscale().normalise({ lower: 2, upper: 99 }).webp({ quality: 82 }).toFile(path.join(OUT, `photo/${name}.webp`));
}

for (const d of ["brand", "photo"]) await mkdir(path.join(OUT, d), { recursive: true });
await mkdir(APP, { recursive: true });
await brand(); await photos(); await halftoneMaps();
await writeFile(path.join(OUT, "README.txt"), "Derivados web generados por scripts/build-images.mjs y scripts/build-audio.py. No editar a mano.\n");
console.log("images ok");
