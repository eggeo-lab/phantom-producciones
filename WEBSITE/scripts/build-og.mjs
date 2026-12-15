/** Imagen para compartir (1200×630): el hero real, sin navegación. Uso: npm run build && npm run serve, y después node scripts/build-og.mjs http://localhost:4173 */
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = (process.argv[2] ?? "http://localhost:4173").replace(/\/$/, "");
const css = `
  .manifesto, .hdr__nav, .hdr .lang, .hdr__cta, .hdr__menu, .hero__side, .hero__star-text, .hero__star > svg, .hero__foot { display: none !important; }
  .hero { --hole: 780px !important; --ex: 660px !important; --ey: 205px !important; --mega: 139px !important; }
  .hero__photo--santiago { --x: 60px !important; --y: -30px !important; --s: 1 !important; }
  .hero__copy { bottom: 30px !important; } .hdr { padding-inline: 48px !important; height: auto !important; } .hero__copy { left: 48px !important; }
  .hdr__logo { width: 124px !important; }
  .hero__star { width: 190px !important; left: 950px !important; top: 105px !important; }
  *, *::before { animation: none !important; transition: none !important; }`;
const browser = await chromium.launch();
for (const lang of ["es", "en"]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await page.goto(`${base}/${lang}/`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: css });
  await page.waitForTimeout(400);
  const shot = await page.screenshot();
  await sharp(shot).resize(1200, 630).jpeg({ quality: 84, mozjpeg: true }).toFile(new URL(`../public/media/og-${lang}.jpg`, import.meta.url).pathname.replaceAll("%20", " "));
  await page.close();
}
await browser.close();
