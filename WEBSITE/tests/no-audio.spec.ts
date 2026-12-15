import { expect, hit, jump, test } from "./helpers";

test("sin extractos publicados, el comparador avisa y sigue mostrando A y B", async ({ page }) => {
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  test.skip(await page.locator(".playstar").isEnabled(), "esta versión incluye los extractos");
  await expect(page.locator(".hero__star")).toContainText("Compará");
  await jump(page, "#escucha");
  await expect(page.locator(".listen__status")).toContainText("cuando estén autorizados");
  await expect(page.locator(".work__play")).toHaveCount(0);
  await hit(page.locator(".ab button").nth(1));
  await expect(page.locator("#escucha")).toHaveAttribute("data-version", "b");
});
