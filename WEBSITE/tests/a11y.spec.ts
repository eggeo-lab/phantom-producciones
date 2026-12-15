import AxeBuilder from "@axe-core/playwright";
import { expect, hit, jump, scrollThrough, test } from "./helpers";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const path of ["es/", "en/", "es/privacidad/"])
  test(`axe sin infracciones en ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await scrollThrough(page);
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });

test("axe sin infracciones con la versión B, los errores y el menú abiertos", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  await hit(page.locator(".ab button").nth(1));
  await hit(page.locator("#formulario button[type=submit]"));
  await page.waitForTimeout(900);
  const run = async () => (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  expect(await run()).toEqual([]);
  if (isMobile) { await jump(page, "#inicio"); await hit(page.locator("header .hdr__menu")); await page.waitForTimeout(800); expect(await run()).toEqual([]); }
});

test("movimiento reducido: sin hero extendido ni contenido oculto", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("html")).not.toHaveClass(/motion/);
  const { hero, vh } = await page.evaluate(() => ({ hero: document.querySelector(".hero")!.getBoundingClientRect().height, vh: innerHeight }));
  expect(hero).toBeLessThan(vh * 1.3);
  await scrollThrough(page);
  for (const id of ["manifiesto", "servicios", "equipo", "contacto"]) await expect(page.locator(`#${id} h2`)).toHaveCSS("opacity", "1");
});

test("el enlace para saltar al contenido es lo primero del teclado", async ({ page, isMobile, browserName }) => {
  test.skip(isMobile || browserName === "webkit", "teclado en escritorio");
  await page.goto("es/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  await expect(page.locator(".skip")).toBeInViewport();
});

test("los controles táctiles miden al menos 24 × 24 px y los principales 44", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  const small = await page.$$eval("button, .btn, summary, .lang a, .hdr__logo, .menu a, .picks label", (els) => els.map((e) => ({ e: e.className || e.tagName, r: e.getBoundingClientRect() })).filter(({ r }) => r.width && (r.width < 40 || r.height < 40)).map(({ e, r }) => `${e} ${Math.round(r.width)}×${Math.round(r.height)}`));
  expect(small).toEqual([]);
});
