import { expect, test } from "@playwright/test";

/** Variante de producción compilada en local. Formspree siempre está simulado: ningún test llega a la casilla del cliente. */
const submit = async (page: import("@playwright/test").Page, url = "/es/") => {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
  await page.locator("#f-name").fill("Prueba automática");
  await page.locator("#f-email").fill("prueba@example.com");
  await page.locator("#f-message").fill("Mensaje de prueba local.");
  await page.waitForTimeout(3100);
  await page.locator("#formulario button[type=submit]").click();
};

test("envía idioma, origen y pack, y confirma solo con respuesta correcta", async ({ page }) => {
  let body = "";
  await page.route("https://formspree.io/**", async (r) => { body = r.request().postData() ?? ""; await r.fulfill({ status: 200, json: { ok: true } }); });
  await submit(page, "/en/?pack=swan");
  await expect(page.locator(".form--done h3")).toHaveText("We’re already listening.");
  for (const [k, v] of [["idioma", "en"], ["origen", "web-production"], ["service", "swan"], ["email", "prueba@example.com"]]) expect(body).toMatch(new RegExp(`name="${k}"\\r\\n\\r\\n${v}`));
  await expect(page.locator(".form__test")).toHaveCount(0);
});

for (const status of [403, 422, 429, 500])
  test(`un ${status} de Formspree nunca se muestra como éxito`, async ({ page }) => {
    await page.route("https://formspree.io/**", (r) => r.fulfill({ status, json: { error: "x" } }));
    await submit(page);
    await expect(page.locator(".form__alert")).toContainText("No pudimos enviar");
    await expect(page.locator(".form--done")).toHaveCount(0);
    await expect(page.locator("#f-message")).toHaveValue("Mensaje de prueba local.");
  });

test("sin conexión avisa y conserva los datos", async ({ page }) => {
  await page.route("https://formspree.io/**", (r) => r.abort());
  await submit(page);
  await expect(page.locator(".form__alert")).toContainText("No hay conexión");
});

test("el campo trampa frena a los bots sin llamar a Formspree", async ({ page }) => {
  let calls = 0;
  await page.route("https://formspree.io/**", (r) => { calls++; return r.abort(); });
  await page.goto("/es/");
  await page.evaluate(() => { (document.querySelector("[name=_gotcha]") as HTMLInputElement).value = "spam"; });
  await page.locator("#f-name").fill("Bot"); await page.locator("#f-email").fill("bot@example.com"); await page.locator("#f-message").fill("spam");
  await page.waitForTimeout(3100);
  await page.locator("#formulario button[type=submit]").click();
  await expect(page.locator(".form__alert")).toContainText("No pudimos enviar");
  expect(calls).toBe(0);
});

test("SEO de producción: canonical, hreflang, sitemap, robots y datos estructurados", async ({ page, request }) => {
  await page.goto("/en/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://phantomprod.com.ar/en/");
  for (const [l, u] of [["es", "es/"], ["en", "en/"], ["x-default", "es/"]]) await expect(page.locator(`link[rel="alternate"][hreflang="${l}"]`)).toHaveAttribute("href", `https://phantomprod.com.ar/${u}`);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index, follow/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const u of ["/es/", "/en/", "/es/privacidad/", "/en/privacy/"]) expect(sitemap).toContain(`https://phantomprod.com.ar${u}`);
  expect(await (await request.get("/robots.txt")).text()).toContain("https://phantomprod.com.ar/sitemap.xml");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld["@graph"].map((g: { "@type": string }) => g["@type"])).toEqual(["Organization", "WebSite", "ItemList", "FAQPage"]);
  expect((await request.get("/media/og-en.jpg")).status()).toBe(200);
});
