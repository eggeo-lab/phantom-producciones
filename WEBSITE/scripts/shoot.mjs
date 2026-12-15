/** Capturas para revisión visual. Uso: node scripts/shoot.mjs <url> <carpeta> [anchos] [ruta] */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const [, , url = "http://localhost:4173", dir = "../EXPORTS/screens", widths = "1440,390", only = ""] = process.argv;
const H = { 360: 740, 390: 844, 430: 932, 768: 1024, 1024: 768, 1440: 900, 1920: 1080 };
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
for (const w of widths.split(",").map(Number)) {
  const page = await browser.newPage({ viewport: { width: w, height: H[w] ?? 900 }, deviceScaleFactor: 1, hasTouch: w < 800, isMobile: w < 800 });
  page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
  page.on("pageerror", (e) => console.log("pageerror:", e.message));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(2600);
  const total = await page.evaluate(() => document.documentElement.scrollHeight), step = Math.round((H[w] ?? 900) * 0.86);
  console.log(w, "alto", total, "overflow-x", await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  let i = 0;
  for (let y = 0; y < total; y += step, i++) {
    // scroll gradual: dispara los revelados igual que una persona
    for (let k = 1; k <= 4; k++) { await page.evaluate((t) => window.scrollTo(0, t), y - step + (step * k) / 4 < 0 ? 0 : y - step + (step * k) / 4); await page.waitForTimeout(70); }
    await page.waitForTimeout(900);
    if (!only || only.split("-").map(Number).reduce((a, b) => i >= a && i <= b)) await page.screenshot({ path: `${dir}/${w}-${String(i).padStart(2, "0")}.png` });
  }
  await page.close();
}
await browser.close();
