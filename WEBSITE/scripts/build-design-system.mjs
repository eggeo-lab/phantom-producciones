/**
 * Genera la parte portable de /DESIGN SYSTEM desde las fuentes de verdad del sitio:
 *   src/styles/tokens.css → tokens/phantom.css y tokens/phantom.tokens.json (formato DTCG)
 *   src/data/audio.json   → recursos/lamina-*.svg y recursos/onda-*.svg
 *   BRAND (solo lectura)  → recursos/ojo.png y recursos/estrella.png
 * Uso: node scripts/build-design-system.mjs   (con --export captura las plantillas en EXPORTS/plantillas)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), ROOT = path.resolve(WEB, ".."), DS = path.join(ROOT, "DESIGN SYSTEM");
const css = await readFile(path.join(WEB, "src/styles/tokens.css"), "utf8");
const vars = [...css.matchAll(/^\s*--([\w-]+):\s*([^;]+);/gm)].map(([, k, v]) => [k, v.trim()]).filter(([k]) => !/^(breakpoint|font)/.test(k));
const breakpoints = Object.fromEntries([...css.matchAll(/--breakpoint-(\w+):\s*([^;]+);/g)].map(([, k, v]) => [k, { $value: v, $type: "dimension" }]));

await writeFile(path.join(DS, "tokens/phantom.css"), `/* PHANTOM · tokens portables. Generado por WEBSITE/scripts/build-design-system.mjs: no editar a mano. */
@font-face { font-family: "Anton"; src: url("../fuentes/Anton-Regular.ttf"); }
@font-face { font-family: "Archivo"; src: url("../fuentes/Archivo.ttf"); font-weight: 100 900; font-stretch: 62% 125%; }
:root {
  --font-display: "Anton", Impact, sans-serif;
  --font-text: "Archivo", Arial, sans-serif;
${vars.map(([k, v]) => `  --${k}: ${v};`).join("\n")}
}
`);

const pick = (re, type) => Object.fromEntries(vars.filter(([k]) => re.test(k)).map(([k, v]) => [k.replace(re, ""), { $value: v, $type: type }]));
const c = (n) => `{color.${n}}`;
await writeFile(path.join(DS, "tokens/phantom.tokens.json"), JSON.stringify({
  $description: "Phantom Producciones. Generado desde WEBSITE/src/styles/tokens.css",
  color: pick(/^color-/, "color"),
  semantic: {
    $type: "color",
    "fondo-principal": { $value: c("ink") }, "texto-principal": { $value: c("paper") }, "accion": { $value: c("flame") }, "sobre-accion": { $value: c("ink") },
    "estado-a": { $value: c("ink") }, "estado-b": { $value: c("flame") }, "reproducir": { $value: c("star") }, "foco": { $value: c("paper") }, "error-fondo": { $value: c("ink") }, "error-texto": { $value: c("paper") },
  },
  font: { display: { $value: ["Anton", "Impact", "sans-serif"], $type: "fontFamily" }, text: { $value: ["Archivo", "Arial", "sans-serif"], $type: "fontFamily" } },
  size: pick(/^fs-/, "dimension"),
  layout: Object.fromEntries(["gut", "col-gap", "section", "max"].map((k) => [k, { $value: vars.find(([n]) => n === k)[1], $type: "dimension" }])),
  breakpoint: breakpoints,
  halftone: { dot: { $value: vars.find(([n]) => n === "dot")[1], $type: "dimension" } },
  motion: { duration: pick(/^t-/, "duration"), ease: Object.fromEntries(vars.filter(([k]) => k.startsWith("ease-")).map(([k, v]) => [k.slice(5), { $value: v.match(/[\d.-]+/g).map(Number), $type: "cubicBezier" }])) },
}, null, 2) + "\n");

// Láminas y ondas en vector, con los mismos datos y la misma fórmula que usa la web.
const audio = JSON.parse(await readFile(path.join(WEB, "src/data/audio.json"), "utf8"));
const dots = (a) => a.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"/>`).join("");
const smooth = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
for (const [slug, d] of Object.entries(audio)) {
  const n = d.print.length, size = 1000, pad = 70, cell = (size - pad * 2) / n, p = [];
  d.print.forEach((row, y) => [...row].forEach((ch, x) => { const r = Math.min(cell * 0.66, cell * 0.64 * (parseInt(ch, 36) / 35) ** 0.85); if (r > 0.6) p.push([pad + (x + 0.5) * cell, pad + (y + 0.5) * cell, r]); }));
  await writeFile(path.join(DS, `recursos/lamina-${slug}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" fill="currentColor">${dots(p)}</svg>`);
  const W = 1920, H = 480, pitch = 12, cols = Math.ceil(W / pitch), w = [], b = d.b, K = b.bands[0].length;
  for (let i = 0; i < cols; i++) {
    const s = Math.floor((i * b.rms.length) / cols), amp = Math.min(1, b.rms[s] * 0.75 + b.peak[s] * 0.75), rows = Math.floor(H / pitch);
    for (let r = -rows; r <= rows; r++) {
      const q = Math.abs(r) / rows, reach = smooth((amp - q) / 0.16 + 0.6); if (reach < 0.03) continue;
      const f = Math.min(K - 1, Math.round((q / Math.max(amp, 0.05)) * (K - 1))), rad = pitch * 0.6 * reach * (0.2 + 0.8 * (parseInt(b.bands[s][f], 36) / 35) ** 1.5);
      if (rad > 0.5) w.push([i * pitch + (r & 1 ? pitch : pitch / 2), H / 2 + (r * pitch) / 2, rad]);
    }
  }
  await writeFile(path.join(DS, `recursos/onda-${slug}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="currentColor">${dots(w)}</svg>`);
}

// Borde de trama: la transición entre dos campos de color.
const edge = []; for (let i = 0; i < 13; i++) for (let x = 0; x <= 137; x++) edge.push([x * 14 + (i % 2 ? 7 : 0), (i + 0.5) * 7, 0.5 + (i / 12) ** 1.15 * 7.3]);
await writeFile(path.join(DS, "recursos/borde.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 91" fill="currentColor">${dots(edge)}</svg>`);

await sharp(path.join(WEB, "public/media/brand/eye.webp")).png({ palette: true, colours: 32 }).toFile(path.join(DS, "recursos/ojo.png"));
const st = { left: 1990, top: 1610, width: 1990, height: 1810 }, raw = await sharp(path.join(ROOT, "BRAND/phantom -02.png")).extract(st).ensureAlpha().raw().toBuffer();
for (let i = 0; i < raw.length; i += 4) { if (!(raw[i] > 80 && raw[i] > raw[i + 1] * 1.8)) raw[i + 3] = 0; raw[i] = 193; raw[i + 1] = 39; raw[i + 2] = 45; }
await sharp(raw, { raw: { width: st.width, height: st.height, channels: 4 } }).resize({ width: 1200 }).png({ palette: true, colours: 32 }).toFile(path.join(DS, "recursos/estrella.png"));
console.log("design system ok");

if (process.argv.includes("--export")) {
  const { chromium } = await import("@playwright/test"), out = path.join(ROOT, "EXPORTS/plantillas");
  await mkdir(out, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 2000, height: 2000 } });
  await page.goto(pathToFileURL(path.join(DS, "index.html")).href + "?plantillas", { waitUntil: "networkidle" });
  for (const el of await page.locator("[data-plantilla]").all()) await el.screenshot({ path: path.join(out, `${await el.getAttribute("data-plantilla")}.png`) });
  await browser.close();
  console.log("plantillas ok");
}
