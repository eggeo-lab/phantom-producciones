import { expect, scrollThrough, test } from "./helpers";

for (const [width, height] of [[360, 740], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]])
  for (const lang of ["es", "en"])
    test(`${width} px, ${lang}: sin desborde horizontal ni títulos cortados`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`${lang}/`);
      await page.waitForLoadState("networkidle");
      await scrollThrough(page);
      const bad = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth, out: string[] = [];
        if (document.documentElement.scrollWidth > vw) out.push(`documento ${document.documentElement.scrollWidth} > ${vw}`);
        for (const e of document.querySelectorAll<HTMLElement>("main h1 *, main h2, main h3, main p, main li, main label, main .btn, footer a")) {
          if (!e.offsetParent || e.closest(".sr-only, .trap, .hero__who, [aria-hidden=true]") || e.querySelector(".sr-only")) continue;
          const range = document.createRange(); range.selectNodeContents(e);
          const r = range.getBoundingClientRect();
          if (r.width > 1 && (r.right > vw + 1 || r.left < -1)) out.push(`${e.tagName}.${e.className} ${e.textContent?.slice(0, 30)} ${Math.round(r.left)}..${Math.round(r.right)}`);
        }
        return out;
      });
      expect(bad).toEqual([]);
    });
