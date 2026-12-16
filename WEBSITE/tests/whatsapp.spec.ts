import { expect, hit, jump, test } from "./helpers";

for (const [lang, name] of [["es", "Escribinos por WhatsApp"], ["en", "Message us on WhatsApp"]] as const)
  test(`el botón de WhatsApp acompaña el recorrido sin tapar portada ni formulario (${lang})`, async ({ page }) => {
    await page.goto(`${lang}/`);
    await page.waitForLoadState("networkidle");
    const wa = page.locator(".wa");
    await expect(wa).toBeHidden();
    for (const id of ["#manifiesto", "#servicios", "#faq"]) {
      await jump(page, id);
      await expect(wa).toBeVisible();
      await expect(wa).toBeInViewport({ ratio: 1 });
    }
    await expect(wa).toHaveAttribute("href", "https://wa.me/5493571690686");
    await expect(wa).toHaveAccessibleName(new RegExp(`^${name}`));
    await jump(page, "#contacto");
    await expect(wa).toBeHidden();
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(wa).toBeHidden();
  });

test("WhatsApp y el mini reproductor no se superponen", async ({ page }) => {
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  test.skip(await page.locator(".playstar").isDisabled(), "esta versión se publica sin los extractos de audio");
  await jump(page, "#escucha");
  await hit(page.locator(".playstar"));
  await expect(page.locator(".playstar")).toHaveAttribute("data-state", "playing", { timeout: 20_000 });
  await jump(page, "#servicios");
  await expect(page.locator(".mini")).toBeVisible();
  await page.waitForTimeout(600);
  const a = (await page.locator(".mini").boundingBox())!, b = (await page.locator(".wa").boundingBox())!;
  expect(a.x + a.width <= b.x || b.y + b.height <= a.y).toBe(true);
});
