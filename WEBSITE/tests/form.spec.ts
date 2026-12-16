import type { Page } from "@playwright/test";
import { expect, hit, jump, test } from "./helpers";

/** La web publicada envía de verdad: ahí el modo de prueba no existe y Formspree se simula. */
const PUBLISHED = !!process.env.SITE_URL;

const fill = async (page: Page) => {
  await page.locator("#f-name").fill("Prueba automática");
  await page.locator("#f-email").fill("prueba@example.com");
  await page.locator("#f-message").fill("Mensaje de prueba local.");
};

test("elegir un pack lo deja seleccionado en el formulario", async ({ page }) => {
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  for (const pack of ["winslow", "swan", "phantom", "custom"]) {
    await jump(page, `[data-pack="${pack}"]`, -300);
    await hit(page.locator(`[data-pack="${pack}"]`));
    await expect(page.locator(`input[name=service][value=${pack}]`)).toBeChecked();
    await page.waitForTimeout(1700);
    expect(Math.abs(await page.locator("#formulario").evaluate((e) => e.getBoundingClientRect().top)), pack).toBeLessThan(80);
  }
});

test("valida, marca los campos y lleva el foco al primero", async ({ page }) => {
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  await page.locator("#f-demo").fill("no es un enlace");
  await hit(page.locator("#formulario button[type=submit]"));
  await expect(page.locator("#f-name")).toBeFocused();
  for (const f of ["name", "email", "demo", "message"]) {
    await expect(page.locator(`#f-${f}`)).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator(`#${f}-err`)).toBeVisible();
  }
  await page.locator("#f-name").fill("Nombre");
  await expect(page.locator("#name-err")).toHaveCount(0);
});

test("modo de prueba: avisa, completa y no envía nada", async ({ page }) => {
  test.skip(PUBLISHED, "solo en la compilación de prueba");
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".form__test")).toContainText("Modo de prueba");
  await fill(page);
  await hit(page.locator("#formulario button[type=submit]"));
  await expect(page.locator(".form--done h3")).toHaveText("Prueba completada.");
  await expect(page.locator(".form--done h3")).toBeFocused();
  await expect(page.locator(".form--done")).toContainText("no se envió ningún dato");
});

for (const [kind, text] of [["error", "No pudimos enviar"], ["offline", "No hay conexión"]])
  test(`estado de error (${kind}) sin perder los datos`, async ({ page }) => {
    test.skip(PUBLISHED, "solo en la compilación de prueba");
    await page.goto(`es/?formtest=${kind}`);
    await page.waitForLoadState("networkidle");
    await fill(page);
    await hit(page.locator("#formulario button[type=submit]"));
    await expect(page.locator(".form__alert")).toContainText(text);
    await expect(page.locator("#f-message")).toHaveValue("Mensaje de prueba local.");
  });

test("web publicada: arma el envío real y confirma (Formspree simulado)", async ({ page }) => {
  test.skip(!PUBLISHED, "solo contra la web publicada");
  let body = "";
  await page.route("https://formspree.io/f/xzeggqvq", async (r) => { body = r.request().postData() ?? ""; await r.fulfill({ status: 200, json: { ok: true }, headers: { "access-control-allow-origin": "*" } }); });
  await page.goto("es/?pack=swan");
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".form__test")).toHaveCount(0);
  await fill(page);
  await page.waitForTimeout(3100);
  await hit(page.locator("#formulario button[type=submit]"));
  await expect(page.locator(".form--done h3")).toHaveText("Ya la estamos escuchando.");
  expect(body).toContain("prueba@example.com");
});
