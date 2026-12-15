import { expect, hit, jump, test } from "./helpers";

type Win = typeof window & { __live: Set<object>; __autoplay: number };
const seconds = (s: string | null) => { const [m, x] = (s ?? "0:0").trim().split("/")[0].split(":").map(Number); return m * 60 + x; };

test.beforeEach(async ({ page }) => {
  // Cuenta las fuentes que suenan: un reproductor son dos (A y B alineadas), nunca más.
  await page.addInitScript(() => {
    const w = window as unknown as Win; w.__live = new Set();
    const { start, stop } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (...a: Parameters<typeof start>) { w.__live.add(this); this.addEventListener("ended", () => w.__live.delete(this)); return start.apply(this, a); };
    AudioBufferSourceNode.prototype.stop = function (...a: Parameters<typeof stop>) { w.__live.delete(this); return stop.apply(this, a); };
  });
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  test.skip(await page.locator(".playstar").isDisabled(), "esta versión se publica sin los extractos de audio");
});

const live = (page: import("@playwright/test").Page) => page.evaluate(() => (window as unknown as Win).__live.size);

test("nada suena ni se descarga sin una acción", async ({ page }) => {
  await jump(page, "#escucha");
  expect(await live(page)).toBe(0);
  expect(await page.evaluate(() => performance.getEntriesByType("resource").filter((r) => r.name.endsWith(".mp3")).length)).toBe(0);
});

test("A/B alterna sin perder la posición", async ({ page }) => {
  await jump(page, "#escucha");
  const star = page.locator(".playstar"), time = page.locator(".listen__time");
  await hit(star);
  await expect(star).toHaveAttribute("data-state", "playing", { timeout: 20_000 });
  await expect.poll(async () => seconds(await time.textContent()), { timeout: 12_000 }).toBeGreaterThanOrEqual(2);
  const before = seconds(await time.textContent());
  await hit(page.locator(".ab button").nth(1));
  await expect(page.locator("#escucha")).toHaveAttribute("data-version", "b");
  await expect(star).toHaveAttribute("data-state", "playing", { timeout: 20_000 });
  const after = seconds(await time.textContent());
  expect(after).toBeGreaterThanOrEqual(before);
  expect(after - before).toBeLessThanOrEqual(3);
  await hit(star);
  await expect(star).toHaveAttribute("data-state", "paused");
  expect(await live(page)).toBe(0);
});

test("cambiar de canción o usar el portfolio nunca superpone reproductores", async ({ page }) => {
  await jump(page, "#escucha");
  await hit(page.locator(".playstar"));
  await expect(page.locator(".playstar")).toHaveAttribute("data-state", "playing", { timeout: 20_000 });
  await hit(page.locator(".cases button").nth(2));
  await expect(page.locator(".listen__song")).toHaveText("Esperándote");
  await jump(page, ".works__grid");
  const play = page.locator(".work__play").nth(1);
  await hit(play);
  await expect(play).toHaveAttribute("data-on", "true", { timeout: 20_000 });
  await expect.poll(() => live(page)).toBeLessThanOrEqual(2);
  await expect(page.locator(".mini")).toHaveAttribute("data-on", "true");
  await expect(page.locator(".mini b")).toHaveText("En la ciudad");
  await hit(page.locator(".mini__play"));
  expect(await live(page)).toBe(0);
});

test("la posición se controla con teclado", async ({ page, isMobile }) => {
  test.skip(isMobile, "teclado en escritorio");
  await jump(page, "#escucha");
  const seek = page.locator(".listen__seek");
  await seek.focus();
  await page.keyboard.press("End");
  await expect(page.locator(".listen__time")).toContainText("00:40 / 00:40");
  await page.keyboard.press("Home");
  await expect(page.locator(".listen__time")).toContainText("00:00 /");
});
